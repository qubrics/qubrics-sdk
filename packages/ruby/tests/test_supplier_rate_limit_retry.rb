# frozen_string_literal: true

require 'minitest/autorun'
require 'qubrics/core'

class QubricsSupplierRateLimitRetryTest < Minitest::Test
  def test_supplier_rate_limit_is_not_replayed_with_the_same_key
    refute Qubrics::Core::Retry.retryable_request?(
      { method: :post, request_headers: { 'Idempotency-Key' => 'idem' },
        body: '{"ok":false,"error":{"code":"supplier_rate_limited","retryable":true}}' }
    )
  end
end
