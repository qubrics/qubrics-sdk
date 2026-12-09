# frozen_string_literal: true

require_relative 'lib/qubrics/gateway/version'

Gem::Specification.new do |spec|
  spec.name = 'qubrics-gateway'
  spec.version = Qubrics::Gateway::VERSION
  spec.authors = ['Qubrics']
  spec.email = ['contact@qubrics.com']
  spec.summary = 'Qubrics Gateway API Ruby client.'
  spec.homepage = 'https://github.com/qubrics/qubrics-sdk'
  spec.license = 'MIT'
  spec.required_ruby_version = '>= 3.1'
  spec.files = Dir.chdir(__dir__) { Dir['lib/**/*.rb', 'README.md', 'CHANGELOG.md', 'LICENSE'] }
  spec.require_paths = ['lib']
  spec.add_dependency 'faraday-multipart', '~> 1.0'
  spec.add_dependency 'marcel', '~> 1.0'
  spec.add_dependency 'qubrics-core', '>= 2.0.0', '< 3.0'
end
