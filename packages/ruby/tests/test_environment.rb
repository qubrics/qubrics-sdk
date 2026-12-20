# frozen_string_literal: true

require 'minitest/autorun'
require 'qubrics/sdk'

class QubricsEnvironmentTest < Minitest::Test
  def test_default_service_request_urls
    names = %w[SENDMUX_BASE_URL QUBRICS_BASE_URL]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    names.each { |name| ENV.delete(name) }
    { mailbox: 'https://api.qubrics.com/v1', management: 'https://api.qubrics.com/v1',
      sending: 'https://smtp.qubrics.com/api/v1' }.each do |surface, base_url|
      prefix = surface == :management ? 'smx_root_' : 'smx_mbx_'
      client = Qubrics::SDK.public_send(surface, api_key: "#{prefix}test")
      assert_equal "#{base_url}/openapi.json", client.api_client.build_request_url('/openapi.json')
      old_host = Qubrics::SDK.public_send(surface, api_key: "#{prefix}test", base_url: 'https://app.qubrics.com/api/v1')
      assert_equal 'https://app.qubrics.com/api/v1/openapi.json', old_host.api_client.build_request_url('/openapi.json')
    end
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end

  def test_mailbox_and_sending_accept_integration_keys
    %i[mailbox sending].each do |surface|
      client = Qubrics::SDK.public_send(surface, api_key: 'smx_int_test')
      assert_equal 'Bearer smx_int_test', client.configuration.auth_settings.values.first[:value]
      error = assert_raises(ArgumentError) { Qubrics::SDK.public_send(surface, api_key: 'smx_root_test') }
      assert_match(/received a root API key/, error.message)
    end
  end

  def test_legacy_then_qubrics_then_explicit_configuration
    names = %w[SENDMUX_API_KEY SENDMUX_BASE_URL QUBRICS_API_KEY QUBRICS_BASE_URL]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    %i[mailbox management sending].each do |surface|
      prefix = surface == :management ? 'smx_root_' : 'smx_mbx_'
      ENV.delete('QUBRICS_API_KEY')
      ENV.delete('QUBRICS_BASE_URL')
      ENV['SENDMUX_API_KEY'] = "#{prefix}legacy"
      ENV['SENDMUX_BASE_URL'] = 'https://legacy.fixture.test/api/v1'
      legacy = Qubrics::SDK.public_send(surface)
      assert_configuration(legacy, "#{prefix}legacy", 'https://legacy.fixture.test/api/v1')
      ENV['QUBRICS_API_KEY'] = "#{prefix}current"
      ENV['QUBRICS_BASE_URL'] = 'https://current.fixture.test/api/v1'
      current = Qubrics::SDK.public_send(surface)
      assert_configuration(current, "#{prefix}current", 'https://current.fixture.test/api/v1')
      explicit = Qubrics::SDK.public_send(surface, api_key: "#{prefix}explicit", base_url: 'https://explicit.fixture.test/api/v1')
      assert_configuration(explicit, "#{prefix}explicit", 'https://explicit.fixture.test/api/v1')
    end
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end

  def test_empty_qubrics_api_key_uses_legacy_value
    names = %w[SENDMUX_API_KEY SENDMUX_ACCESS_TOKEN QUBRICS_API_KEY QUBRICS_ACCESS_TOKEN]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    names.each { |name| ENV.delete(name) }
    ENV['QUBRICS_API_KEY'] = ''
    %i[mailbox management sending].each do |surface|
      prefix = surface == :management ? 'smx_root_' : 'smx_mbx_'
      ENV['SENDMUX_API_KEY'] = "#{prefix}legacy"
      assert_equal "#{prefix}legacy", Qubrics::SDK.public_send(surface).configuration.access_token
    end
    ENV['SENDMUX_API_KEY'] = ''
    error = assert_raises(ArgumentError) { Qubrics::SDK.sending }
    assert_match(/API keys must start with/, error.message)
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end

  def test_empty_qubrics_access_token_uses_legacy_value
    names = %w[SENDMUX_API_KEY SENDMUX_ACCESS_TOKEN QUBRICS_API_KEY QUBRICS_ACCESS_TOKEN]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    names.each { |name| ENV.delete(name) }
    ENV['QUBRICS_ACCESS_TOKEN'] = ''
    ENV['SENDMUX_ACCESS_TOKEN'] = 'legacy-token'
    %i[mailbox management sending].each do |surface|
      assert_equal 'legacy-token', Qubrics::SDK.public_send(surface).configuration.access_token
    end
    ENV['SENDMUX_ACCESS_TOKEN'] = ''
    error = assert_raises(ArgumentError) { Qubrics::SDK.sending }
    assert_match(/valid bare access token/, error.message)
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end

  def test_empty_qubrics_base_url_uses_legacy_value
    names = %w[SENDMUX_BASE_URL QUBRICS_BASE_URL]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    ENV['QUBRICS_BASE_URL'] = ''
    ENV['SENDMUX_BASE_URL'] = 'https://legacy.fixture.test/api/v1'
    %i[mailbox management sending].each do |surface|
      prefix = surface == :management ? 'smx_root_' : 'smx_mbx_'
      client = Qubrics::SDK.public_send(surface, api_key: "#{prefix}explicit")
      assert_equal 'https://legacy.fixture.test/api/v1', client.configuration.base_url
    end
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end

  private

  def assert_configuration(client, api_key, base_url)
    assert_equal api_key, client.configuration.access_token
    assert_equal base_url, client.configuration.base_url
  end
end
