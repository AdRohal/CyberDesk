/// File Service
///
/// Handles file operations including reading files and computing hashes
/// on file contents.
use std::fs;
use std::path::Path;
use tokio::fs::File;
use tokio::io::AsyncReadExt;

use crate::AppResult;
use crate::services::hash_service::{HashAlgorithm, HashService};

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

impl FileService {
    /// Compute hashes for a file
    pub async fn hash_file(
        file_path: &str,
        algorithms: Vec<HashAlgorithm>,
    ) -> crate::AppResult<FileHashResult> {
        let path = Path::new(file_path);

        // Verify file exists
        if !path.exists() {
            return Err(format!("File not found: {}", file_path).into());
        }

        // Get file metadata
        let metadata = fs::metadata(path)?;
        let size = metadata.len();

        if size == 0 {
            return Err("Cannot hash empty file".into());
        }

        // Limit file size to 500MB for safety
        if size > 500 * 1024 * 1024 {
            return Err("File size exceeds 500MB limit".into());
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

        // Read file contents
        let mut file = File::open(path).await?;
        let mut buffer = vec![0u8; size as usize];
        file.read_exact(&mut buffer).await?;

        // Compute hashes
        let mut hashes = std::collections::HashMap::new();

        for algorithm in &algorithms {
            let hash = HashService::hash_file(&buffer, *algorithm)?;
            hashes.insert(algorithm.as_str().to_string(), hash);
        }

        Ok(FileHashResult {
            file_name,
            file_path: file_path.to_string(),
            size,
            last_modified: format_timestamp(last_modified),
            algorithms_requested: algorithms,
            hashes,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Validate file path (security check)
    pub fn validate_path(file_path: &str) -> crate::AppResult<()> {
        let path = Path::new(file_path);

        // Prevent path traversal
        if path
            .components()
            .any(|c| matches!(c, std::path::Component::ParentDir))
        {
            return Err("Path traversal not allowed".into());
        }

        // Check if it's an absolute path or relative to current directory
        if !path.is_absolute() && !path.starts_with(".") {
            return Err("Must use absolute path or relative path starting with .".into());
        }

        Ok(())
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

    #[test]
    fn test_format_timestamp() {
        let timestamp = format_timestamp(0);
        assert!(!timestamp.is_empty());
    }

    #[test]
    fn test_validate_path() {
        assert!(FileService::validate_path("/absolute/path").is_ok());
        assert!(FileService::validate_path("./relative/path").is_ok());
        assert!(FileService::validate_path("../traversal").is_err());
    }
}
