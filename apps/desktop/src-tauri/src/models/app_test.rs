#[cfg(test)]
mod tests {
    use crate::models::{AppMetadata, Platform};

    #[test]
    fn platform_serializes_to_lowercase() {
        let json = serde_json::to_string(&Platform::Linux).unwrap();
        assert_eq!(json, "\"linux\"");
    }

    #[test]
    fn app_metadata_serializes_correctly() {
        let metadata = AppMetadata {
            name: "CyberDesk".to_string(),
            version: "0.1.0".to_string(),
            platform: Platform::Windows,
        };

        let json = serde_json::to_string(&metadata).unwrap();
        assert!(json.contains("\"name\":\"CyberDesk\""));
        assert!(json.contains("\"version\":\"0.1.0\""));
        assert!(json.contains("\"platform\":\"windows\""));
    }
}
