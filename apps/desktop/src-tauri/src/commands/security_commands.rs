/**
 * Security Commands
 *
 * Tauri command handlers for security-related operations:
 * password generation, hashing, file hashing, and entropy calculation.
 */

use crate::AppResult;
use crate::services::{
    PasswordService, PasswordOptions, GeneratedPassword,
    HashService, HashAlgorithm, TextHash,
    EntropyService, EntropyResult,
    FileService, FileHashResult,
};

/// Generate a password with specified options
#[tauri::command]
pub fn generate_password(
    length: usize,
    uppercase: bool,
    lowercase: bool,
    numbers: bool,
    symbols: bool,
    exclude_ambiguous: bool,
) -> AppResult<GeneratedPassword> {
    let options = PasswordOptions {
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
        exclude_ambiguous,
    };

    PasswordService::generate(&options)
}

/// Generate multiple passwords
#[tauri::command]
pub fn generate_multiple_passwords(
    count: usize,
    length: usize,
    uppercase: bool,
    lowercase: bool,
    numbers: bool,
    symbols: bool,
    exclude_ambiguous: bool,
) -> AppResult<Vec<GeneratedPassword>> {
    let options = PasswordOptions {
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
        exclude_ambiguous,
    };

    PasswordService::generate_multiple(count, &options)
}

/// Hash text using specified algorithm
#[tauri::command]
pub fn hash_text(input: String, algorithm: String) -> AppResult<TextHash> {
    let algo = match algorithm.to_lowercase().as_str() {
        "md5" => HashAlgorithm::MD5,
        "sha1" => HashAlgorithm::SHA1,
        "sha256" => HashAlgorithm::SHA256,
        "sha512" => HashAlgorithm::SHA512,
        "blake3" => HashAlgorithm::BLAKE3,
        _ => return Err("Unsupported hash algorithm".into()),
    };

    HashService::hash_text(&input, algo)
}

/// Compare two hashes
#[tauri::command]
pub fn compare_hashes(hash1: String, hash2: String) -> AppResult<bool> {
    Ok(HashService::compare_hashes(&hash1, &hash2))
}

/// Calculate password entropy and strength
#[tauri::command]
pub fn calculate_entropy(password: String) -> AppResult<EntropyResult> {
    EntropyService::calculate(&password)
}

/// Hash a file
#[tauri::command]
pub async fn hash_file(file_path: String, algorithms: Vec<String>) -> AppResult<FileHashResult> {
    // Validate and convert algorithm strings
    let hash_algorithms: Result<Vec<HashAlgorithm>, String> = algorithms
        .iter()
        .map(|algo| match algo.to_lowercase().as_str() {
            "md5" => Ok(HashAlgorithm::MD5),
            "sha1" => Ok(HashAlgorithm::SHA1),
            "sha256" => Ok(HashAlgorithm::SHA256),
            "sha512" => Ok(HashAlgorithm::SHA512),
            "blake3" => Ok(HashAlgorithm::BLAKE3),
            _ => Err(format!("Unsupported hash algorithm: {}", algo)),
        })
        .collect();

    let algos = hash_algorithms?;

    if algos.is_empty() {
        return Err("At least one hash algorithm must be selected".into());
    }

    FileService::hash_file(&file_path, algos).await
}
