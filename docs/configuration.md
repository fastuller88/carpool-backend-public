# Configuration for an isolated environment

The publication copy does not include working credentials or database exports. The original business workflows are preserved; this is not the later architecture modernization.

The application loads dotenv in its existing startup path. `.env.example` lists environment-variable names detected in the backend, with empty credentials and a local database example. Set only the variables required by the configured integrations and do not commit the resulting `.env`.

Firebase credentials are loaded from `FIREBASE_SERVICE_ACCOUNT_PATH`, falling back to `./firebase-service-account.local.json`. The tracked example is deliberately invalid and cannot authenticate. Supply a legitimate service-account file privately when exercising push integration; do not copy private-key material into the example.

SMS provider values are obtained from application settings in MongoDB by the existing service; `.env.example` does not configure those records. Use synthetic settings and separate test-provider credentials for an isolated demonstration.

Historical literal credentials have been replaced with unmistakable example strings. Existing environment-based configuration remains environment-based. No credential has been tested against a provider or revoked by this change.

Startup, provider delivery, and end-to-end workflows have not been validated in this publication preparation. Do not interpret a clean source scan as a completed runtime or application-security audit.
