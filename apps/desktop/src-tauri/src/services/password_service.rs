/**
 * Password Generation Service
 *
 * Handles secure password generation with customizable options
 * including character set selection and entropy calculation.
 */

use crate::models::app::PasswordStrength;
use rand::Rng;

/// Options for password generation
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct PasswordOptions {
    pub length: usize,
    pub uppercase: bool,
    pub lowercase: bool,
    pub numbers: bool,
    pub symbols: bool,
    pub exclude_ambiguous: bool,
}

/// Generated password with metadata
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct GeneratedPassword {
    pub password: String,
    pub entropy: f64,
    pub strength: PasswordStrength,
}

pub struct PasswordService;

impl PasswordService {
    /// Generate a single password with given options
    pub fn generate(options: &PasswordOptions) -> crate::AppResult<GeneratedPassword> {
        let charset = Self::build_charset(options);

        if charset.is_empty() {
            return Err("No character sets selected".into());
        }

        if options.length == 0 || options.length > 256 {
            return Err("Password length must be between 1 and 256".into());
        }

        let mut rng = rand::thread_rng();
        let password: String = (0..options.length)
            .map(|_| {
                let idx = rng.gen_range(0..charset.len());
                charset[idx] as char
            })
            .collect();

        let entropy = Self::calculate_entropy(&password, &charset);
        let strength = Self::determine_strength(entropy);

        Ok(GeneratedPassword {
            password,
            entropy,
            strength,
        })
    }

    /// Generate multiple passwords
    pub fn generate_multiple(
        count: usize,
        options: &PasswordOptions,
    ) -> crate::AppResult<Vec<GeneratedPassword>> {
        if count == 0 || count > 100 {
            return Err("Can only generate 1-100 passwords at once".into());
        }

        (0..count)
            .map(|_| Self::generate(options))
            .collect()
    }

    /// Build character set based on options
    fn build_charset(options: &PasswordOptions) -> Vec<u8> {
        let mut charset = Vec::new();

        if options.uppercase {
            charset.extend_from_slice(b"ABCDEFGHIJKLMNOPQRSTUVWXYZ");
        }

        if options.lowercase {
            charset.extend_from_slice(b"abcdefghijklmnopqrstuvwxyz");
        }

        if options.numbers {
            charset.extend_from_slice(b"0123456789");
        }

        if options.symbols {
            charset.extend_from_slice(b"!@#$%^&*()-_=+[]{}|;:,.<>?");
        }

        // Remove ambiguous characters if requested
        if options.exclude_ambiguous {
            charset.retain(|&c| match c {
                b'0' | b'O' | b'l' | b'1' | b'I' | b'S' | b'5' => false,
                _ => true,
            });
        }

        charset
    }

    /// Calculate Shannon entropy of a password
    pub fn calculate_entropy(password: &str, charset: &[u8]) -> f64 {
        if password.is_empty() || charset.is_empty() {
            return 0.0;
        }

        let charset_size = charset.len() as f64;
        let password_length = password.len() as f64;

        // Shannon entropy: H = log2(charset_size) * password_length
        password_length * charset_size.log2()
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

    /// Estimate crack time (simplified)
    pub fn estimate_crack_time(entropy: f64) -> String {
        // Assuming 1 trillion guesses per second
        let seconds = 2_f64.powf(entropy) / (1e12 * 2.0);

        if seconds < 1.0 {
            "< 1 second".to_string()
        } else if seconds < 60.0 {
            format!("{:.0} seconds", seconds)
        } else if seconds < 3600.0 {
            format!("{:.0} minutes", seconds / 60.0)
        } else if seconds < 86400.0 {
            format!("{:.0} hours", seconds / 3600.0)
        } else if seconds < 31536000.0 {
            format!("{:.0} days", seconds / 86400.0)
        } else if seconds < 3153600000.0 {
            format!("{:.0} years", seconds / 31536000.0)
        } else {
            "Centuries".to_string()
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_generate_password() {
        let options = PasswordOptions {
            length: 16,
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: false,
            exclude_ambiguous: false,
        };

        let result = PasswordService::generate(&options);
        assert!(result.is_ok());

        let password = result.unwrap();
        assert_eq!(password.password.len(), 16);
        assert!(password.entropy > 0.0);
    }

    #[test]
    fn test_entropy_calculation() {
        let charset: Vec<u8> = (b'a'..=b'z').collect();
        let entropy = PasswordService::calculate_entropy("password", &charset);
        assert!(entropy > 0.0);
    }
}
