from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Annotated, Any

import httpx
from fastmcp.server.auth import AccessToken, RemoteAuthProvider
from fastmcp.server.auth.providers.jwt import JWTVerifier
from pydantic import AnyHttpUrl, TypeAdapter, UrlConstraints

logger = logging.getLogger(__name__)
INTROSPECTION_TIMEOUT_SECONDS = 5.0

AuthorizationServerUrl = Annotated[AnyHttpUrl, UrlConstraints(preserve_empty_path=True)]
AUTHORIZATION_SERVER_URL_ADAPTER: TypeAdapter[AnyHttpUrl] = TypeAdapter(AuthorizationServerUrl)
HOSTED_MCP_RESOURCE_URLS = ("https://mcp.qubrics.com/mcp", "https://mcp.sendmux.ai/mcp")
HOSTED_MCP_DISCOVERY_SCOPES = (
    "analytics.read",
    "billing.read",
    "domain.create",
    "domain.read",
    "domain.verify",
    "email.send",
    "logs.read",
    "mailbox.admin.create",
    "mailbox.admin.manage",
    "mailbox.admin.read",
    "mailbox.read",
    "mailbox.settings.update",
    "webhook.create",
    "webhook.manage",
    "webhook.read",
)


@dataclass(frozen=True)
class HostedAuthConfig:
    issuer: str | list[str]
    authorization_servers: tuple[str, ...]
    jwks_uri: str
    resource_base_url: str
    mcp_path: str = "/mcp"
    audience: str | None = None
    scopes_supported: tuple[str, ...] = ()
    resource_name: str = "Qubrics MCP"

    @property
    def resource_url(self) -> str:
        return hosted_mcp_resource_url(self.resource_base_url, self.mcp_path)


def hosted_mcp_resource_url(resource_base_url: str, mcp_path: str) -> str:
    return f"{resource_base_url.rstrip('/')}/{mcp_path.lstrip('/')}"


@dataclass(frozen=True)
class HostedTokenIntrospection:
    url: str
    internal_bearer_token: str | None
    resource: str
    transport: httpx.AsyncBaseTransport | None = None


class IntrospectedJWTVerifier(JWTVerifier):
    """Asks the app on every request (RFC 7662), so a revoked grant stops at once rather than at token expiry."""

    def __init__(self, *, introspection: HostedTokenIntrospection, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self._introspection = introspection
        self._client = httpx.AsyncClient(transport=introspection.transport, timeout=INTROSPECTION_TIMEOUT_SECONDS)

    async def verify_token(self, token: str) -> AccessToken | None:
        access_token = await super().verify_token(token)
        if access_token is None:
            return None
        # ponytail: one app round trip per request, no cache, so revocation bites on the next call;
        # add a seconds-long positive cache keyed by token if introspection latency shows up in MCP p95.
        try:
            response = await self._client.post(
                self._introspection.url,
                data={"token": token, "token_type_hint": "access_token", "resource": self._introspection.resource},
                headers={"Authorization": f"Bearer {self._introspection.internal_bearer_token or ''}"},
            )
            response.raise_for_status()
            active = response.json().get("active") is True
        except (httpx.HTTPError, ValueError, AttributeError):
            # Fail closed: a token the app cannot confirm is treated as inactive.
            logger.warning("hosted MCP token introspection failed", exc_info=True)
            return None
        return access_token if active else None


def create_remote_auth_provider(
    config: HostedAuthConfig,
    introspection: HostedTokenIntrospection | None = None,
) -> RemoteAuthProvider:
    audience = config.audience or config.resource_url
    if audience != config.resource_url:
        raise ValueError(f"hosted MCP JWT audience must match resource URL: {config.resource_url}")

    verifier_options: dict[str, Any] = {
        "jwks_uri": config.jwks_uri,
        "issuer": config.issuer,
        "audience": list(HOSTED_MCP_RESOURCE_URLS) if audience in HOSTED_MCP_RESOURCE_URLS else audience,
    }
    token_verifier = (
        IntrospectedJWTVerifier(introspection=introspection, **verifier_options)
        if introspection is not None
        else JWTVerifier(**verifier_options)
    )

    return RemoteAuthProvider(
        token_verifier=token_verifier,
        authorization_servers=[
            AUTHORIZATION_SERVER_URL_ADAPTER.validate_python(server) for server in config.authorization_servers
        ],
        base_url=config.resource_base_url,
        resource_base_url=config.resource_base_url,
        scopes_supported=list(config.scopes_supported) or None,
        resource_name=config.resource_name,
    )
