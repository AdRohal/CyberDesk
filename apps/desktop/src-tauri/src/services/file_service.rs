/// File Service
///
/// Handles file operations including reading files and computing hashes
/// on file contents.
use std::fs;
use std::path::PathBuf;
use tokio::fs::File;
use tokio::io::AsyncReadExt;

use crate::services::hash_service::{HashAlgorithm, StreamingHasher};

/// File information with computed hashes
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct FileHashResult {
    pub file_name: String,
    pub file_path: String,
    pub size: u64,
    pub last_modified: String,
    pub algorithms_requested: Vec<HashAlgorithm>,
    pub hashes: std::collections::HashMap<String, String>,
    pub timestamp: String,
}

pub struct FileService;

/// Files are read in pieces of this size, so memory use stays constant for any file size.
const CHUNK_SIZE: usize = 1024 * 1024;

impl FileService {
    /// Compute hashes for a file, reading it once in small pieces
    pub async fn hash_file(
        file_path: &str,
        algorithms: Vec<HashAlgorithm>,
    ) -> crate::AppResult<FileHashResult> {
        let path = Self::resolve_file_path(file_path)?;

        let metadata = fs::metadata(&path)?;
        if metadata.len() == 0 {
            return Err("Cannot hash empty file".into());
        }

        let file_name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("unknown")
            .to_string();

        let last_modified = metadata
            .modified()?
            .duration_since(std::time::UNIX_EPOCH)?
            .as_secs();

        // One pass over the file feeds every requested algorithm
        let mut hashers: Vec<(HashAlgorithm, StreamingHasher)> = algorithms
            .iter()
            .map(|algorithm| (*algorithm, StreamingHasher::new(*algorithm)))
            .collect();

        let mut file = File::open(&path).await?;
        let mut buffer = vec![0u8; CHUNK_SIZE];
        let mut size: u64 = 0;
        loop {
            let read = file.read(&mut buffer).await?;
            if read == 0 {
                break;
            }
            size += read as u64;
            for (_, hasher) in hashers.iter_mut() {
                hasher.update(&buffer[..read]);
            }
        }

        let hashes = hashers
            .into_iter()
            .map(|(algorithm, hasher)| (algorithm.as_str().to_string(), hasher.finalize_hex()))
            .collect();

        Ok(FileHashResult {
            file_name,
            file_path: path.display().to_string(),
            size,
            last_modified: format_timestamp(last_modified),
            algorithms_requested: algorithms,
            hashes,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Turns what the user typed into the real file it points to, or explains why it cannot be hashed.
    ///
    /// The path is canonicalized: `..` segments and links are resolved, so what is hashed (and shown in the
    /// result) is the actual file. Only regular files are accepted, never directories or devices.
    pub fn resolve_file_path(file_path: &str) -> crate::AppResult<PathBuf> {
        let trimmed = file_path.trim().trim_matches('"');
        if trimmed.is_empty() {
            return Err("Enter the path of a file".into());
        }
        if trimmed.contains('\0') {
            return Err("The path contains an invalid character".into());
        }

        let resolved = fs::canonicalize(trimmed)
            .map_err(|_| crate::errors::AppError::NotFound(format!("File not found: {trimmed}")))?;

        if !resolved.is_file() {
            return Err(format!("Not a regular file: {trimmed}").into());
        }

        Ok(resolved)
    }
}

/// Format Unix timestamp as readable string
fn format_timestamp(secs: u64) -> String {
    let datetime = chrono::DateTime::<chrono::Local>::from(
        std::time::UNIX_EPOCH + std::time::Duration::from_secs(secs),
    );
    datetime.format("%Y-%m-%d %H:%M:%S").to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    /// A temporary file that is removed when the test ends
    struct TempFile(PathBuf);

    impl TempFile {
        fn with_contents(name: &str, contents: &[u8]) -> Self {
            let path =
                std::env::temp_dir().join(format!("cyberdesk-test-{}-{name}", std::process::id()));
            fs::File::create(&path)
                .unwrap()
                .write_all(contents)
                .unwrap();
            TempFile(path)
        }

        fn path_str(&self) -> String {
            self.0.display().to_string()
        }
    }

    impl Drop for TempFile {
        fn drop(&mut self) {
            let _ = fs::remove_file(&self.0);
        }
    }

    #[test]
    fn test_format_timestamp() {
        let timestamp = format_timestamp(0);
        assert!(!timestamp.is_empty());
    }

    #[tokio::test]
    async fn hashes_a_file_with_every_algorithm_in_one_pass() {
        let file = TempFile::with_contents("abc.txt", b"abc");
        let result = FileService::hash_file(
            &file.path_str(),
            vec![HashAlgorithm::MD5, HashAlgorithm::SHA256],
        )
        .await
        .unwrap();

        assert_eq!(result.size, 3);
        assert_eq!(result.hashes["md5"], "900150983cd24fb0d6963f7d28e17f72");
        assert_eq!(
            result.hashes["sha256"],
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[tokio::test]
    async fn a_file_larger_than_one_chunk_hashes_the_same_as_in_memory() {
        let data: Vec<u8> = (0..(CHUNK_SIZE * 2 + 12_345))
            .map(|i| (i % 253) as u8)
            .collect();
        let file = TempFile::with_contents("big.bin", &data);

        let result = FileService::hash_file(&file.path_str(), vec![HashAlgorithm::SHA256])
            .await
            .unwrap();

        assert_eq!(result.size, data.len() as u64);
        let expected =
            crate::services::hash_service::HashService::hash_file(&data, HashAlgorithm::SHA256)
                .unwrap();
        assert_eq!(result.hashes["sha256"], expected);
    }

    #[tokio::test]
    async fn empty_files_and_missing_files_are_refused() {
        let empty = TempFile::with_contents("empty.txt", b"");
        assert!(
            FileService::hash_file(&empty.path_str(), vec![HashAlgorithm::MD5])
                .await
                .is_err()
        );
        assert!(
            FileService::hash_file("definitely/not/here.bin", vec![HashAlgorithm::MD5])
                .await
                .is_err()
        );
    }

    #[test]
    fn resolve_rejects_blank_and_directory_paths() {
        assert!(FileService::resolve_file_path("   ").is_err());
        assert!(FileService::resolve_file_path("\"\"").is_err());
        let directory = std::env::temp_dir();
        assert!(FileService::resolve_file_path(&directory.display().to_string()).is_err());
    }

    #[test]
    fn resolve_follows_parent_segments_to_the_real_file() {
        let file = TempFile::with_contents("dots.txt", b"x");
        let name = file.0.file_name().unwrap().to_string_lossy().to_string();
        // temp_dir/../<temp dir name>/<file>: the ".." is resolved, so the actual file is found
        let dir = std::env::temp_dir();
        let dir_name = dir.file_name().unwrap().to_string_lossy().to_string();
        let roundabout = dir.join("..").join(dir_name).join(&name);

        let resolved = FileService::resolve_file_path(&roundabout.display().to_string()).unwrap();
        assert_eq!(resolved, fs::canonicalize(&file.0).unwrap());
    }
}
