package gateway

import "qubrics.com/go/v4/core"

// APIError maps ExecuteBadGateway into the shared typed API error.
func (r *ExecuteBadGateway) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 502)
	return err
}

// APIError maps ExecuteBadRequest into the shared typed API error.
func (r *ExecuteBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps ExecuteForbidden into the shared typed API error.
func (r *ExecuteForbidden) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 403)
	return err
}

// APIError maps ExecuteGatewayTimeout into the shared typed API error.
func (r *ExecuteGatewayTimeout) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 504)
	return err
}

// APIError maps ExecuteInternalServerError into the shared typed API error.
func (r *ExecuteInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps ExecuteNotFound into the shared typed API error.
func (r *ExecuteNotFound) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 404)
	return err
}

// APIError maps ExecuteRequestEntityTooLarge into the shared typed API error.
func (r *ExecuteRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps ExecuteServiceUnavailable into the shared typed API error.
func (r *ExecuteServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps ExecuteTooManyRequests into the shared typed API error.
func (r *ExecuteTooManyRequests) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 429)
	return err
}

// APIError maps ExecuteUnauthorized into the shared typed API error.
func (r *ExecuteUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}

// APIError maps GetSupplierOrderBadRequest into the shared typed API error.
func (r *GetSupplierOrderBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps GetSupplierOrderForbidden into the shared typed API error.
func (r *GetSupplierOrderForbidden) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 403)
	return err
}

// APIError maps GetSupplierOrderInternalServerError into the shared typed API error.
func (r *GetSupplierOrderInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps GetSupplierOrderNotFound into the shared typed API error.
func (r *GetSupplierOrderNotFound) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 404)
	return err
}

// APIError maps GetSupplierOrderRequestEntityTooLarge into the shared typed API error.
func (r *GetSupplierOrderRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps GetSupplierOrderServiceUnavailable into the shared typed API error.
func (r *GetSupplierOrderServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps GetSupplierOrderUnauthorized into the shared typed API error.
func (r *GetSupplierOrderUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}

// APIError maps ListUsageBadRequest into the shared typed API error.
func (r *ListUsageBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps ListUsageForbidden into the shared typed API error.
func (r *ListUsageForbidden) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 403)
	return err
}

// APIError maps ListUsageInternalServerError into the shared typed API error.
func (r *ListUsageInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps ListUsageNotFound into the shared typed API error.
func (r *ListUsageNotFound) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 404)
	return err
}

// APIError maps ListUsageRequestEntityTooLarge into the shared typed API error.
func (r *ListUsageRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps ListUsageServiceUnavailable into the shared typed API error.
func (r *ListUsageServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps ListUsageUnauthorized into the shared typed API error.
func (r *ListUsageUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}

// APIError maps SearchBadRequest into the shared typed API error.
func (r *SearchBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps SearchInternalServerError into the shared typed API error.
func (r *SearchInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps SearchRequestEntityTooLarge into the shared typed API error.
func (r *SearchRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps SearchServiceUnavailable into the shared typed API error.
func (r *SearchServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps SearchUnauthorized into the shared typed API error.
func (r *SearchUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}

// APIError maps SetSupplierOrderBadRequest into the shared typed API error.
func (r *SetSupplierOrderBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps SetSupplierOrderForbidden into the shared typed API error.
func (r *SetSupplierOrderForbidden) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 403)
	return err
}

// APIError maps SetSupplierOrderInternalServerError into the shared typed API error.
func (r *SetSupplierOrderInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps SetSupplierOrderNotFound into the shared typed API error.
func (r *SetSupplierOrderNotFound) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 404)
	return err
}

// APIError maps SetSupplierOrderRequestEntityTooLarge into the shared typed API error.
func (r *SetSupplierOrderRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps SetSupplierOrderServiceUnavailable into the shared typed API error.
func (r *SetSupplierOrderServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps SetSupplierOrderUnauthorized into the shared typed API error.
func (r *SetSupplierOrderUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}

// APIError maps ValidateEmailBadGateway into the shared typed API error.
func (r *ValidateEmailBadGateway) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 502)
	return err
}

// APIError maps ValidateEmailBadRequest into the shared typed API error.
func (r *ValidateEmailBadRequest) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 400)
	return err
}

// APIError maps ValidateEmailForbidden into the shared typed API error.
func (r *ValidateEmailForbidden) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 403)
	return err
}

// APIError maps ValidateEmailGatewayTimeout into the shared typed API error.
func (r *ValidateEmailGatewayTimeout) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 504)
	return err
}

// APIError maps ValidateEmailInternalServerError into the shared typed API error.
func (r *ValidateEmailInternalServerError) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 500)
	return err
}

// APIError maps ValidateEmailNotFound into the shared typed API error.
func (r *ValidateEmailNotFound) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 404)
	return err
}

// APIError maps ValidateEmailRequestEntityTooLarge into the shared typed API error.
func (r *ValidateEmailRequestEntityTooLarge) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 413)
	return err
}

// APIError maps ValidateEmailServiceUnavailable into the shared typed API error.
func (r *ValidateEmailServiceUnavailable) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 503)
	return err
}

// APIError maps ValidateEmailTooManyRequests into the shared typed API error.
func (r *ValidateEmailTooManyRequests) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 429)
	return err
}

// APIError maps ValidateEmailUnauthorized into the shared typed API error.
func (r *ValidateEmailUnauthorized) APIError() *core.APIError {
	err, _ := core.APIErrorFromResponse(&r.Response, 401)
	return err
}
