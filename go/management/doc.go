// Package management contains the Qubrics Management API client.
//
// Create a client with New and an API key using the smx_int_ prefix, or an older
// smx_root_ key. The
// client exposes generated methods for domains, mailboxes, sending accounts,
// billing, logs, and webhooks, plus typed request and response models,
// idempotency and conditional request helpers, retry configuration, and API
// error mapping through APIErrorFromResponse.
package management

// DefaultBaseURL is the production Qubrics Management API base URL.
const DefaultBaseURL = "https://api.qubrics.com/v1"
