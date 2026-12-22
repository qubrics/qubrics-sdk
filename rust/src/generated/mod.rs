//! OpenAPI provenance for the first-party Sendmux Rust SDK.
//!
//! This module is reserved for generated Rust output and source-of-truth
//! metadata. Hand-written client helpers live in `core`, `sending`, `mailbox`,
//! and `management`.

mod management_keys;

/// Repository-relative OpenAPI snapshot path used for Sendmux provenance.
///
/// This path is relative to the `sendmux-sdk` monorepo, not to downstream
/// projects that install this crate from crates.io.
pub const SENDING_OPENAPI_PATH: &str =
    "packages/python/mcp/qubrics/mcp/openapi/openapi-sending.json";

/// SHA-256 of `SENDING_OPENAPI_PATH` at the time this crate surface was added.
pub const SENDING_OPENAPI_SHA256: &str =
    "59c321ba27a17c53c331b82a068feb9a49afe3152fb43ae2c8bbd5c7afe061a2";

/// Repository-relative OpenAPI snapshot path used for Sendmux provenance.
///
/// This path is relative to the `sendmux-sdk` monorepo, not to downstream
/// projects that install this crate from crates.io.
pub const APP_OPENAPI_PATH: &str = "packages/python/mcp/qubrics/mcp/openapi/openapi-app.json";

/// SHA-256 of `APP_OPENAPI_PATH` at the time this crate surface was added.
pub const APP_OPENAPI_SHA256: &str =
    "cdd5539f8b642c0ca963a2d7c3b60c71f8f1bd63fbad8b52d1d878e090478ff7";

/// Tags included from the Sending API snapshot.
pub const SENDING_TAGS: &[&str] = &["Emails", "Meta"];

/// Tags included from the app API snapshot for the Mailbox surface.
pub const MAILBOX_TAGS: &[&str] = &["Mailbox API"];

/// Tags included from the app API snapshot for the Management surface.
pub const MANAGEMENT_TAGS: &[&str] = &[
    "API keys",
    "Billing",
    "Connection",
    "Domain Filters",
    "Domains",
    "Emails",
    "Inboxes",
    "Mailbox Filters",
    "Mailboxes",
    "Sending accounts",
    "Webhooks",
];

/// Named sending operations represented by this curated client.
pub const SENDING_OPERATIONS: &[Operation] = &[
    Operation::new("sendingGetConnection", "GET", "/me"),
    Operation::new("sendingGetOpenApiSpec", "GET", "/emails/openapi.json"),
    Operation::new("sendingSendEmail", "POST", "/emails/send"),
    Operation::new("sendingSendEmailBatch", "POST", "/emails/send/batch"),
];

/// Named mailbox operations represented by this curated client.
pub const MAILBOX_OPERATIONS: &[Operation] = &[
    Operation::new("mailboxGetConnection", "GET", "/mailbox/connection"),
    Operation::new("mailboxGetMe", "GET", "/mailbox/me"),
    Operation::new("mailboxGetMessage", "GET", "/mailbox/messages/{message_id}"),
    Operation::new("mailboxListFolders", "GET", "/mailbox/folders"),
    Operation::new("mailboxListMessages", "GET", "/mailbox/messages"),
    Operation::new("mailboxSendMessage", "POST", "/mailbox/messages/send"),
];

/// Named management operations represented by this curated client.
pub const MANAGEMENT_OPERATIONS: &[Operation] = &[
    Operation::new("managementCreateApiKey", "POST", "/keys"),
    Operation::new("managementCreateDomain", "POST", "/domains"),
    Operation::new("managementCreateMailbox", "POST", "/mailboxes"),
    Operation::new("managementGetApiKey", "GET", "/keys/{public_id}"),
    Operation::new("managementGetConnection", "GET", "/me"),
    Operation::new("managementGetDomain", "GET", "/domains/{public_id}"),
    Operation::new("managementGetMailbox", "GET", "/mailboxes/{public_id}"),
    Operation::new("managementListApiKeys", "GET", "/keys"),
    Operation::new("managementListBalance", "GET", "/billing/balance"),
    Operation::new("managementListDomains", "GET", "/domains"),
    Operation::new("managementListMailboxes", "GET", "/mailboxes"),
    Operation::new("managementListPermissions", "GET", "/permissions"),
    Operation::new("managementListProviders", "GET", "/providers"),
    Operation::new("managementListWebhooks", "GET", "/webhooks"),
    Operation::new("managementRevokeApiKey", "DELETE", "/keys/{public_id}"),
    Operation::new("managementUpdateApiKey", "PATCH", "/keys/{public_id}"),
];

/// Minimal OpenAPI operation provenance.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Operation {
    pub operation_id: &'static str,
    pub method: &'static str,
    pub path: &'static str,
}

impl Operation {
    pub const fn new(operation_id: &'static str, method: &'static str, path: &'static str) -> Self {
        Self {
            operation_id,
            method,
            path,
        }
    }
}
