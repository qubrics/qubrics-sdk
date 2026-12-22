# frozen_string_literal: true

require 'minitest/autorun'
require 'qubrics/sdk'

class QubricsRubyMailboxEventsHostTest < Minitest::Test
  def test_only_the_event_stream_leaves_the_default_mailbox_host
    names = %w[SENDMUX_BASE_URL QUBRICS_BASE_URL]
    previous = names.to_h { |name| [name, ENV.fetch(name, nil)] }
    names.each { |name| ENV.delete(name) }
    { nil => ['https://app.qubrics.com/api/v1', 'https://api.qubrics.com/v1'],
      'https://api.qubrics.com/v1/' => ['https://app.qubrics.com/api/v1', 'https://api.qubrics.com/v1'],
      'https://custom.fixture.test/api/v1' => ['https://custom.fixture.test/api/v1'] * 2 }
      .each do |base_url, (events, other)|
      client = Qubrics::SDK.mailbox(api_key: 'smx_mbx_test', base_url: base_url)
      requested = []
      client.api_client.define_singleton_method(:call_api) do |_method, path, opts = {}|
        requested << build_request_url(path, opts)
        [nil, 200, {}]
      end
      client.mailbox_api.mailbox_stream_events
      client.mailbox_api.mailbox_get_connection
      assert_equal ["#{events}/mailbox/events", "#{other}/mailbox/connection"], requested
    end
  ensure
    previous.each { |name, value| value.nil? ? ENV.delete(name) : ENV[name] = value }
  end
end
