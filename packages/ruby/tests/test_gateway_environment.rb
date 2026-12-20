# frozen_string_literal: true

require 'minitest/autorun'
require 'qubrics/sdk'

class QubricsGatewayEnvironmentTest < Minitest::Test
  def test_gateway_reads_only_its_own_base_url
    names = %w[QUBRICS_BASE_URL SENDMUX_BASE_URL QUBRICS_GATEWAY_BASE_URL]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    ENV['QUBRICS_BASE_URL'] = 'https://shared.fixture.test/v1'
    ENV['SENDMUX_BASE_URL'] = 'https://legacy.fixture.test/v1'
    ENV.delete('QUBRICS_GATEWAY_BASE_URL')
    client = Qubrics::Gateway::Client.new(api_key: 'smx_root_test')
    assert_equal 'https://api.qubrics.com/openapi.json', client.api_client.build_request_url('/openapi.json')
    ENV['QUBRICS_GATEWAY_BASE_URL'] = 'https://gateway.fixture.test'
    client = Qubrics::Gateway::Client.new(api_key: 'smx_root_test')
    assert_equal 'https://gateway.fixture.test/openapi.json', client.api_client.build_request_url('/openapi.json')
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end
end
