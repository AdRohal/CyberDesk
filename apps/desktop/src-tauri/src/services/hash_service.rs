/**
 * Hash Calculation Service
 *
 * Supports multiple hashing algorithms: MD5, SHA-1, SHA-256, SHA-512, BLAKE3
 * Used for text hashing and file verification.
 */

use md5;
use sha1::{Digest as Sha1Digest, Sha1};
use sha2::{Sha256, Sha512, Digest as Sha2Digest};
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
    fn bytes_to_hex(bytes: &[u8]) -> String {
        let mut result = String::with_capacity(bytes.len() * 2);
        for byte in bytes {
            write!(result, "{:02x}", byte).unwrap();
        }
        result
    }

    /// Compute hash of file contents
    pub fn hash_file(data: &[u8], algorithm: HashAlgorithm) -> crate::AppResult<String> {
        let hash = match algorithm {
            HashAlgorithm::MD5 => {
                let digest = md5::compute(data);
                format!("{:x}", digest)
            }
            HashAlgorithm::SHA1 => {
                let mut hasher = Sha1::new();
                hasher.update(data);
                let result = hasher.finalize();
                Self::bytes_to_hex(&result)
            }
            HashAlgorithm::SHA256 => {
                let mut hasher = Sha256::new();
                hasher.update(data);
                let result = hasher.finalize();
                Self::bytes_to_hex(&result)
            }
            HashAlgorithm::SHA512 => {
                let mut hasher = Sha512::new();
                hasher.update(data);
                let result = hasher.finalize();
                Self::bytes_to_hex(&result)
            }
            HashAlgorithm::BLAKE3 => {
                let hash = blake3::hash(data);
                hash.to_hex().to_string()
            }
        };

        Ok(hash)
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
}
