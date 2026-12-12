/// Hash Calculation Service
///
/// Supports multiple hashing algorithms: MD5, SHA-1, SHA-256, SHA-512, BLAKE3
/// Used for text hashing and file verification.
use md5;
use sha1::{Digest as Sha1Digest, Sha1};
use sha2::{Sha256, Sha512};
use std::fmt::Write;

#[derive(Debug, Clone, Copy, serde::Serialize, serde::Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum HashAlgorithm {
    MD5,
    SHA1,
    SHA256,
    SHA512,
    BLAKE3,
}

impl HashAlgorithm {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::MD5 => "md5",
            Self::SHA1 => "sha1",
            Self::SHA256 => "sha256",
            Self::SHA512 => "sha512",
            Self::BLAKE3 => "blake3",
        }
    }
}

/// Hash computation result
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct TextHash {
    pub input: String,
    pub algorithm: HashAlgorithm,
    pub hash: String,
    pub timestamp: String,
}

/// Incremental hasher: feed data in pieces, get the same result as hashing it all at once.
/// Used for files, so a large file never has to be held in memory.
pub enum StreamingHasher {
    Md5(md5::Context),
    Sha1(Sha1),
    Sha256(Sha256),
    Sha512(Sha512),
    Blake3(Box<blake3::Hasher>),
}

impl StreamingHasher {
    pub fn new(algorithm: HashAlgorithm) -> Self {
        match algorithm {
            HashAlgorithm::MD5 => Self::Md5(md5::Context::new()),
            HashAlgorithm::SHA1 => Self::Sha1(Sha1::new()),
            HashAlgorithm::SHA256 => Self::Sha256(Sha256::new()),
            HashAlgorithm::SHA512 => Self::Sha512(Sha512::new()),
            HashAlgorithm::BLAKE3 => Self::Blake3(Box::new(blake3::Hasher::new())),
        }
    }

    pub fn update(&mut self, data: &[u8]) {
        match self {
            Self::Md5(hasher) => hasher.consume(data),
            Self::Sha1(hasher) => hasher.update(data),
            Self::Sha256(hasher) => hasher.update(data),
            Self::Sha512(hasher) => hasher.update(data),
            Self::Blake3(hasher) => {
                hasher.update(data);
            }
        }
    }

    pub fn finalize_hex(self) -> String {
        match self {
            Self::Md5(hasher) => format!("{:x}", hasher.compute()),
            Self::Sha1(hasher) => HashService::bytes_to_hex(&hasher.finalize()),
            Self::Sha256(hasher) => HashService::bytes_to_hex(&hasher.finalize()),
            Self::Sha512(hasher) => HashService::bytes_to_hex(&hasher.finalize()),
            Self::Blake3(hasher) => hasher.finalize().to_hex().to_string(),
        }
    }
}

pub struct HashService;

impl HashService {
    /// Compute hash of text using specified algorithm
    pub fn hash_text(input: &str, algorithm: HashAlgorithm) -> crate::AppResult<TextHash> {
        let hash = match algorithm {
            HashAlgorithm::MD5 => Self::md5(input),
            HashAlgorithm::SHA1 => Self::sha1(input),
            HashAlgorithm::SHA256 => Self::sha256(input),
            HashAlgorithm::SHA512 => Self::sha512(input),
            HashAlgorithm::BLAKE3 => Self::blake3(input),
        };

        Ok(TextHash {
            input: input.to_string(),
            algorithm,
            hash,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Compute MD5 hash
    fn md5(input: &str) -> String {
        let digest = md5::compute(input.as_bytes());
        format!("{:x}", digest)
    }

    /// Compute SHA-1 hash
    fn sha1(input: &str) -> String {
        let mut hasher = Sha1::new();
        hasher.update(input.as_bytes());
        let result = hasher.finalize();
        Self::bytes_to_hex(&result)
    }

    /// Compute SHA-256 hash
    fn sha256(input: &str) -> String {
        let mut hasher = Sha256::new();
        hasher.update(input.as_bytes());
        let result = hasher.finalize();
        Self::bytes_to_hex(&result)
    }

    /// Compute SHA-512 hash
    fn sha512(input: &str) -> String {
        let mut hasher = Sha512::new();
        hasher.update(input.as_bytes());
        let result = hasher.finalize();
        Self::bytes_to_hex(&result)
    }

    /// Compute BLAKE3 hash
    fn blake3(input: &str) -> String {
        let hash = blake3::hash(input.as_bytes());
        hash.to_hex().to_string()
    }

    /// Convert bytes to hex string
    pub(crate) fn bytes_to_hex(bytes: &[u8]) -> String {
        let mut result = String::with_capacity(bytes.len() * 2);
        for byte in bytes {
            write!(result, "{:02x}", byte).unwrap();
        }
        result
    }

    /// Compute hash of data already in memory
    pub fn hash_file(data: &[u8], algorithm: HashAlgorithm) -> crate::AppResult<String> {
        let mut hasher = StreamingHasher::new(algorithm);
        hasher.update(data);
        Ok(hasher.finalize_hex())
    }

    /// Compare two hashes
    pub fn compare_hashes(hash1: &str, hash2: &str) -> bool {
        // Normalize both hashes (lowercase, no whitespace)
        let h1 = hash1.trim().to_lowercase();
        let h2 = hash2.trim().to_lowercase();
        h1 == h2
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_md5() {
        let hash = HashService::md5("hello");
        assert_eq!(hash, "5d41402abc4b2a76b9719d911017c592");
    }

    #[test]
    fn test_sha256() {
        let hash = HashService::sha256("hello");
        assert_eq!(
            hash,
            "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
        );
    }

    #[test]
    fn test_compare_hashes() {
        assert!(HashService::compare_hashes(
            "5d41402abc4b2a76b9719d911017c592",
            "5D41402ABC4B2A76B9719D911017C592"
        ));

        assert!(!HashService::compare_hashes(
            "5d41402abc4b2a76b9719d911017c592",
            "different_hash"
        ));
    }

    const ALL: [HashAlgorithm; 5] = [
        HashAlgorithm::MD5,
        HashAlgorithm::SHA1,
        HashAlgorithm::SHA256,
        HashAlgorithm::SHA512,
        HashAlgorithm::BLAKE3,
    ];

    #[test]
    fn known_vectors_for_abc() {
        let hash = |algorithm| HashService::hash_file(b"abc", algorithm).unwrap();
        assert_eq!(hash(HashAlgorithm::MD5), "900150983cd24fb0d6963f7d28e17f72");
        assert_eq!(
            hash(HashAlgorithm::SHA1),
            "a9993e364706816aba3e25717850c26c9cd0d89d"
        );
        assert_eq!(
            hash(HashAlgorithm::SHA256),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
        assert!(hash(HashAlgorithm::SHA512).starts_with("ddaf35a193617aba"));
        assert_eq!(
            hash(HashAlgorithm::BLAKE3),
            "6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85"
        );
    }

    #[test]
    fn empty_input_known_vectors() {
        assert_eq!(
            HashService::hash_file(b"", HashAlgorithm::MD5).unwrap(),
            "d41d8cd98f00b204e9800998ecf8427e"
        );
        assert_eq!(
            HashService::hash_file(b"", HashAlgorithm::BLAKE3).unwrap(),
            "af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262"
        );
    }

    #[test]
    fn streaming_in_small_pieces_matches_hashing_all_at_once() {
        let data: Vec<u8> = (0..10_000u32).map(|i| (i % 251) as u8).collect();
        for algorithm in ALL {
            let whole = HashService::hash_file(&data, algorithm).unwrap();

            let mut streaming = StreamingHasher::new(algorithm);
            for chunk in data.chunks(777) {
                streaming.update(chunk);
            }
            assert_eq!(streaming.finalize_hex(), whole, "{algorithm:?}");
        }
    }
}
