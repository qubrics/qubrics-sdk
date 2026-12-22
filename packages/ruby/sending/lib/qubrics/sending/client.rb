# frozen_string_literal: true

module Qubrics
  module Sending
    DEFAULT_BASE_URL = 'https://api.qubrics.com/v1'
    UPLOAD_BASE_URL = 'https://smtp.qubrics.com/api/v1'
    private_constant :UPLOAD_BASE_URL

    class ApiClient < Generated::ApiClient
      def build_request_url(path, opts = {})
        url = super
        return url unless opts[:operation] == :'AttachmentsApi.sending_complete_attachment_upload'

        url.sub(%r{\A#{Regexp.escape(DEFAULT_BASE_URL)}/}, "#{UPLOAD_BASE_URL}/")
      end

      def update_params_for_auth!(header_params, query_params, auth_names)
        auth_names = Array(auth_names)
        if !auth_names.empty? && (auth_names - %w[UploadTokenQubrics UploadTokenSendmux]).empty?
          apply_upload_token_auth!(header_params)
          return
        end
        return super unless config.access_token_getter && !auth_names.empty?

        header_params['Authorization'] = "Bearer #{config.access_token_with_refresh}"
      end

      def call_api(...)
        super
      rescue Generated::ApiError => e
        raise Qubrics::Core::ErrorMapper.map(e)
      end

      private

      def apply_upload_token_auth!(header_params)
        upload_headers = %w[X-Qubrics-Upload-Token X-Sendmux-Upload-Token]
        return if upload_headers.any? { |header| header_params[header] || header_params[header.to_sym] }

        upload_headers.each do |header|
          token = config.api_key_with_prefix(header)
          next if token.nil? || token.empty?

          header_params[header] = token
          break
        end
      end
    end

    class Client
      attr_reader :api_client, :configuration

      def initialize(api_key: nil, access_token: nil, base_url: nil, retry_options: nil)
        qubrics_base_url = ENV.fetch('QUBRICS_BASE_URL', nil)
        qubrics_base_url = nil if qubrics_base_url&.empty?
        @configuration = Qubrics::Core::Auth.configure_bearer(
          Generated::Configuration.new,
          api_key,
          Qubrics::Core::ApiKeySurface::SENDING,
          base_url: base_url || qubrics_base_url || ENV.fetch('SENDMUX_BASE_URL', DEFAULT_BASE_URL),
          access_token: access_token
        )
        Qubrics::Core::Retry.configure(@configuration, retry_options)
        @api_client = ApiClient.new(@configuration)
      end

      def attachments
        @attachments ||= Generated::AttachmentsApi.new(@api_client)
      end

      def emails
        @emails ||= Generated::EmailsApi.new(@api_client)
      end

      def meta
        @meta ||= Generated::MetaApi.new(@api_client)
      end
    end
  end
end
