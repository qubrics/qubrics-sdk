use crate::core::{ApiKeySurface, RequestOptions, Response, Result, Transport};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;

pub const DEFAULT_BASE_URL: &str = "https://api.qubrics.com";

#[derive(Clone)]
pub struct GatewayClient {
    transport: Transport,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct ValidationResult {
    pub email: String,
    pub result: String,
    pub served_by: String,
    pub served_by_fallback: bool,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct SupplierOrder {
    pub endpoint_id: String,
    pub supplier_order: Vec<String>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct Usage {
    pub calls: Vec<UsageCall>,
    pub daily_totals: Vec<UsageDailyTotal>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct UsageCall {
    pub endpoint: String,
    pub price_microdollars: i64,
    pub result_class: String,
    pub served_by: String,
    pub time: String,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct UsageDailyTotal {
    pub day: String,
    pub endpoint: String,
    pub price_microdollars: i64,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct SearchResult {
    pub access: String,
    pub description: String,
    pub id: String,
    pub input_schema: Option<Value>,
    pub price: Value,
    pub required_parameters: Vec<String>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq)]
pub struct PaymentRequired {
    pub amount_needed_microdollars: Option<i64>,
    pub balance_microdollars: Option<i64>,
    pub code: String,
    pub owner_invite_url: Option<String>,
    pub top_up_url: Option<String>,
    pub limit_microdollars: Option<i64>,
    pub resets_at: Option<String>,
    pub spent_microdollars: Option<i64>,
}

#[derive(Serialize)]
struct ValidateEmailRequest<'a> {
    email: &'a str,
    waterfall: bool,
}

#[derive(Serialize)]
struct SearchRequest<'a> {
    query: &'a str,
    category: Option<&'a str>,
    detail: bool,
}

#[derive(Serialize)]
struct ExecuteRequest<'a> {
    endpoint_id: &'a str,
    params: &'a Value,
}

#[derive(Serialize)]
struct SupplierOrderRequest<'a> {
    endpoint_id: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    supplier_order: Option<&'a [String]>,
}

#[derive(Serialize)]
struct UsageRequest<'a> {
    start_at: &'a str,
    end_at: &'a str,
    limit: Option<i64>,
    cursor: Option<&'a str>,
}

impl GatewayClient {
    pub fn new(api_key: impl Into<String>) -> Result<Self> {
        Ok(Self {
            transport: Transport::new(api_key, ApiKeySurface::Root, DEFAULT_BASE_URL)?,
        })
    }

    pub fn new_with_access_token(token: impl Into<String>) -> Result<Self> {
        Ok(Self {
            transport: Transport::new_with_access_token(token, DEFAULT_BASE_URL)?,
        })
    }

    pub fn with_base_url(mut self, base_url: impl AsRef<str>) -> Result<Self> {
        self.transport = self.transport.with_base_url(base_url)?;
        Ok(self)
    }

    pub fn with_http_client(mut self, client: Client) -> Self {
        self.transport = self.transport.with_http_client(client);
        self
    }

    pub async fn validate_email(
        &self,
        email: &str,
        waterfall: bool,
        options: &RequestOptions,
    ) -> Result<Response<ValidationResult>> {
        self.transport
            .post_json(
                "/v1/enrichment/validate-email",
                &ValidateEmailRequest { email, waterfall },
                Some(options),
            )
            .await
    }

    pub async fn search(
        &self,
        query: &str,
        category: Option<&str>,
        detail: bool,
    ) -> Result<Response<Vec<SearchResult>>> {
        self.transport
            .post_json(
                "/v1/search",
                &SearchRequest {
                    query,
                    category,
                    detail,
                },
                None,
            )
            .await
    }

    pub async fn execute(
        &self,
        endpoint_id: &str,
        params: &Value,
        options: &RequestOptions,
    ) -> Result<Response<Value>> {
        self.transport
            .post_json(
                "/v1/execute",
                &ExecuteRequest {
                    endpoint_id,
                    params,
                },
                Some(options),
            )
            .await
    }

    pub async fn get_supplier_order(&self, endpoint_id: &str) -> Result<Response<SupplierOrder>> {
        self.transport
            .post_json(
                "/v1/account/get-supplier-order",
                &SupplierOrderRequest {
                    endpoint_id,
                    supplier_order: None,
                },
                None,
            )
            .await
    }

    pub async fn set_supplier_order(
        &self,
        endpoint_id: &str,
        supplier_order: &[String],
    ) -> Result<Response<SupplierOrder>> {
        self.transport
            .post_json(
                "/v1/account/set-supplier-order",
                &SupplierOrderRequest {
                    endpoint_id,
                    supplier_order: Some(supplier_order),
                },
                None,
            )
            .await
    }

    pub async fn list_usage(
        &self,
        start_at: &str,
        end_at: &str,
        limit: Option<i64>,
        cursor: Option<&str>,
    ) -> Result<Response<Usage>> {
        self.transport
            .post_json(
                "/v1/account/usage",
                &UsageRequest {
                    start_at,
                    end_at,
                    limit,
                    cursor,
                },
                None,
            )
            .await
    }
}
