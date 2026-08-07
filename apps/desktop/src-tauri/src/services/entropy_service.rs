use crate::models::app::PasswordStrength;

/// Entropy Calculation Service
///
/// Calculates Shannon entropy and estimates password strength
/// based on character composition and length.
use crate::AppResult;

/// Result of entropy calculation
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct EntropyResult {
    pub password: String,
    pub entropy: f64,
    pub strength: PasswordStrength,
    pub estimated_crack_time: String,
    pub character_set_size: usize,
}

pub struct EntropyService;

impl EntropyService {
    /// Calculate entropy and strength of a password
    pub fn calculate(password: &str) -> crate::AppResult<EntropyResult> {
        if password.is_empty() {
            return Err("Password cannot be empty".into());
        }

        let character_set_size = Self::determine_character_set(password);
        let entropy = Self::calculate_entropy(password, character_set_size);
        let strength = Self::determine_strength(entropy);
        let estimated_crack_time = Self::estimate_crack_time(entropy);

        Ok(EntropyResult {
            password: password.to_string(),
            entropy,
            strength,
            estimated_crack_time,
            character_set_size,
        })
    }

    /// Determine character set size based on password content
    fn determine_character_set(password: &str) -> usize {
        let mut charset_size = 0;

        // Check for lowercase
        if password.chars().any(|c| c.is_ascii_lowercase()) {
            charset_size += 26;
        }

        // Check for uppercase
        if password.chars().any(|c| c.is_ascii_uppercase()) {
            charset_size += 26;
        }

        // Check for digits
        if password.chars().any(|c| c.is_ascii_digit()) {
            charset_size += 10;
        }

        // Check for symbols
        if password.chars().any(|c| !c.is_ascii_alphanumeric()) {
            charset_size += 32; // Conservative estimate for symbols
        }

        charset_size
    }

    /// Calculate Shannon entropy
    fn calculate_entropy(password: &str, charset_size: usize) -> f64 {
        if charset_size == 0 || password.is_empty() {
            return 0.0;
        }

        let password_length = password.len() as f64;
        let charset_size_f64 = charset_size as f64;

        // Shannon entropy: H = log2(charset_size) * password_length
        password_length * charset_size_f64.log2()
    }

    /// Determine password strength based on entropy
    pub fn determine_strength(entropy: f64) -> PasswordStrength {
        match entropy {
            e if e < 32.0 => PasswordStrength::Weak,
            e if e < 60.0 => PasswordStrength::Medium,
            e if e < 90.0 => PasswordStrength::Strong,
            _ => PasswordStrength::VeryStrong,
        }
    }

    /// Estimate time to crack password
    /// Assumes 1 trillion guesses per second (GPU attack)
    pub fn estimate_crack_time(entropy: f64) -> String {
        // Average crack time = 2^entropy / 2 / guesses_per_second
        // With 1 trillion guesses per second (very fast GPU attack)
        let guesses_per_second = 1e12; // 1 trillion
        let average_seconds = 2_f64.powf(entropy - 1.0) / guesses_per_second;

        if average_seconds < 1.0 {
            "< 1 second".to_string()
        } else if average_seconds < 60.0 {
            format!("{:.0} seconds", average_seconds)
        } else if average_seconds < 3600.0 {
            format!("{:.0} minutes", average_seconds / 60.0)
        } else if average_seconds < 86400.0 {
            format!("{:.0} hours", average_seconds / 3600.0)
        } else if average_seconds < 31536000.0 {
            format!("{:.0} days", average_seconds / 86400.0)
        } else if average_seconds < 3153600000.0 {
            format!("{:.0} years", average_seconds / 31536000.0)
        } else {
            "Centuries".to_string()
        }
    }

    /// Get detailed breakdown of character composition
    pub fn analyze_composition(password: &str) -> CompositionAnalysis {
        CompositionAnalysis {
            has_lowercase: password.chars().any(|c| c.is_ascii_lowercase()),
            has_uppercase: password.chars().any(|c| c.is_ascii_uppercase()),
            has_numbers: password.chars().any(|c| c.is_ascii_digit()),
            has_symbols: password.chars().any(|c| !c.is_ascii_alphanumeric()),
            length: password.len(),
        }
    }
}

/// Character composition analysis
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct CompositionAnalysis {
    pub has_lowercase: bool,
    pub has_uppercase: bool,
    pub has_numbers: bool,
    pub has_symbols: bool,
    pub length: usize,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_entropy_calculation() {
        let result = EntropyService::calculate("MyPassword123!").unwrap();
        assert!(result.entropy > 0.0);
        assert_eq!(result.password, "MyPassword123!");
    }

    #[test]
    fn test_strength_determination() {
        assert_eq!(
            EntropyService::determine_strength(20.0),
            PasswordStrength::Weak
        );
        assert_eq!(
            EntropyService::determine_strength(50.0),
            PasswordStrength::Medium
        );
        assert_eq!(
            EntropyService::determine_strength(75.0),
            PasswordStrength::Strong
        );
        assert_eq!(
            EntropyService::determine_strength(100.0),
            PasswordStrength::VeryStrong
        );
    }

    #[test]
    fn test_character_set_size() {
        assert_eq!(EntropyService::determine_character_set("abc"), 26);
        assert_eq!(EntropyService::determine_character_set("abcABC123"), 62);
        assert!(EntropyService::determine_character_set("abcABC123!") > 62);
    }
}
