from __future__ import annotations

import os
from collections.abc import AsyncIterator, Mapping, Sequence
from contextlib import asynccontextmanager
from dataclasses import dataclass
from urllib.parse import urlparse

import httpx
import uvicorn
from fastmcp import FastMCP
from fastmcp.server.auth import RemoteAuthProvider
from fastmcp.server.auth.providers.jwt import JWTVerifier
from fastmcp.server.middleware import AuthMiddleware
from mcp.server.auth.routes import build_resource_metadata_url, create_protected_resource_routes
from pydantic import AnyHttpUrl
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, PlainTextResponse
from starlette.routing import Route
from starlette.types import ASGIApp, Receive, Scope, Send
from starlette.applications import Starlette

from qubrics.mcp.config import DEFAULT_APP_BASE_URL, ServerConfig, Surface, config_from_env, env_value, parse_csv
from qubrics.mcp.a2a import A2A_IDENTITIES, A2A_RESOURCE_URL, A2ATokenVerifier, build_a2a_http_components
from qubrics.mcp.hosted_auth import (
    HOSTED_MCP_DISCOVERY_SCOPES,
    HOSTED_MCP_RESOURCE_URLS,
    HostedAuthConfig,
    HostedTokenIntrospection,
    create_remote_auth_provider,
    hosted_mcp_resource_url,
)
from qubrics.mcp.hosted_proxy import HostedProxyConfig, build_hosted_operation_manifest
from qubrics.mcp.observability import init_posthog_from_env, posthog_exception_middleware
from qubrics.mcp.permissions import tool_permission_auth_check
from qubrics.mcp.security import BearerScopeChallengeMiddleware, MCPHeaderGuardMiddleware, OriginGuardMiddleware
from qubrics.mcp.server import SENDMUX_MCP_VERSION, create_server
from qubrics.mcp.specs import load_spec, prepare_for_fastmcp

HOSTED_SURFACES: tuple[Surface, ...] = ("mailbox", "management", "sending")
DEFAULT_MCP_RESOURCE_BASE_URL = "https://mcp.qubrics.com"
DEFAULT_MCP_APP_ORIGIN = "https://app.qubrics.com"
DEFAULT_MCP_PATH = "/mcp"
HOSTED_CORS_ALLOWED_HEADERS = (
    "Accept",
    "Authorization",
    "Content-Type",
    "Last-Event-ID",
    "Mcp-Session-Id",
    "MCP-Protocol-Version",
    "Mcp-Method",
    "Mcp-Name",
)
HOSTED_CORS_EXPOSE_HEADERS = ("Mcp-Session-Id", "MCP-Protocol-Version")
HOSTED_CORS_ALLOWED_METHODS = ("GET", "POST", "DELETE", "OPTIONS")


@dataclass(frozen=True)
class HostedServerRuntimeConfig:
    issuer: str | list[str]
    authorization_servers: tuple[str, ...]
    jwks_uri: str
    resource_base_url: str
    proxy_url: str
    introspection_url: str
    internal_bearer_token: str | None
    mcp_path: str
    host: str
    port: int
    stateless_http: bool
    scopes_supported: tuple[str, ...]
    allowed_origins: tuple[str, ...]
    # qubrics/qubrics#1391: off once the MCP hostnames route to the gateway; A2A keeps running here.
    mcp_enabled: bool = True


def hosted_runtime_config_from_env() -> HostedServerRuntimeConfig:
    app_origin = env_value("SENDMUX_MCP_APP_ORIGIN") or origin_from_url(
        env_value("SENDMUX_APP_BASE_URL", DEFAULT_APP_BASE_URL)
    )
    resource_base_url = env_value("SENDMUX_MCP_RESOURCE_BASE_URL", DEFAULT_MCP_RESOURCE_BASE_URL)
    mcp_path = env_value("SENDMUX_MCP_PATH", DEFAULT_MCP_PATH)
    issuers = parse_csv(env_value("SENDMUX_MCP_OAUTH_ISSUER")) or (app_origin,)
    issuer: str | list[str] = issuers[0] if len(issuers) == 1 else list(issuers)
    authorization_servers = parse_csv(env_value("SENDMUX_MCP_AUTHORIZATION_SERVERS")) or issuers
    jwks_uri = env_value("SENDMUX_MCP_JWKS_URI", f"{app_origin}/.well-known/jwks.json")
    proxy_url = env_value("SENDMUX_MCP_PROXY_URL", f"{app_origin}/api/internal/mcp/proxy")
    introspection_url = env_value("SENDMUX_MCP_INTROSPECTION_URL", f"{app_origin}/api/internal/oauth/introspect")
    allowed_origins = normalise_hosted_allowed_origins(
        parse_csv(env_value("SENDMUX_MCP_ALLOWED_ORIGINS")) or default_hosted_allowed_origins(app_origin)
    )

    return HostedServerRuntimeConfig(
        issuer=issuer,
        authorization_servers=authorization_servers,
        jwks_uri=jwks_uri,
        resource_base_url=resource_base_url,
        proxy_url=proxy_url,
        introspection_url=introspection_url,
        internal_bearer_token=os.environ.get("INTERNAL_API_SECRET"),
        mcp_path=mcp_path,
        host=env_value("SENDMUX_MCP_HOST", "0.0.0.0"),
        port=int(env_value("SENDMUX_MCP_PORT", "8765")),
        stateless_http=True,
        scopes_supported=parse_csv(env_value("SENDMUX_MCP_SCOPES_SUPPORTED")) or HOSTED_MCP_DISCOVERY_SCOPES,
        allowed_origins=allowed_origins,
        mcp_enabled=env_value("QUBRICS_HOSTED_MCP_ENABLED", "true") != "false",
    )


def create_hosted_server(
    runtime: HostedServerRuntimeConfig | None = None,
    *,
    introspection_transport: httpx.AsyncBaseTransport | None = None,
) -> FastMCP:
    runtime = runtime or hosted_runtime_config_from_env()
    auth_provider = create_remote_auth_provider(
        HostedAuthConfig(
            issuer=runtime.issuer,
            authorization_servers=runtime.authorization_servers,
            jwks_uri=runtime.jwks_uri,
            resource_base_url=runtime.resource_base_url,
            mcp_path=runtime.mcp_path,
            scopes_supported=runtime.scopes_supported,
        ),
        HostedTokenIntrospection(
            url=runtime.introspection_url,
            internal_bearer_token=runtime.internal_bearer_token,
            resource=hosted_mcp_resource_url(runtime.resource_base_url, runtime.mcp_path),
            transport=introspection_transport,
        ),
    )
    parent = FastMCP(
        "Qubrics MCP",
        version=SENDMUX_MCP_VERSION,
        auth=auth_provider,
        middleware=[AuthMiddleware(auth=tool_permission_auth_check)],
    )

    for surface in HOSTED_SURFACES:
        surface_config = hosted_surface_config(surface, runtime)
        child = create_server(
            surface_config,
            auth_provider=auth_provider,
            hosted_proxy_config=hosted_mcp_proxy_config(runtime, surface_config),
        )
        parent.mount(child)

    @parent.custom_route("/health", methods=["GET"], include_in_schema=False)
    async def health(_request: Request) -> JSONResponse:
        return JSONResponse({"status": "ok", "surfaces": list(HOSTED_SURFACES)})

    return parent


def hosted_mcp_proxy_config(
    runtime: HostedServerRuntimeConfig,
    surface_config: ServerConfig,
) -> HostedProxyConfig:
    return HostedProxyConfig(
        proxy_url=runtime.proxy_url,
        upstream_base_url=surface_config.api_base_url,
        internal_bearer_token=runtime.internal_bearer_token,
        resource=hosted_mcp_resource_url(runtime.resource_base_url, runtime.mcp_path),
        protocol="mcp",
    )


def run_hosted() -> None:
    observability = init_posthog_from_env()
    runtime = hosted_runtime_config_from_env()
    app = create_hosted_http_app(runtime)
    try:
        uvicorn.run(
            app,
            host=runtime.host,
            port=runtime.port,
        )
    finally:
        if observability is not None:
            observability.shutdown()


def create_hosted_http_app(
    runtime: HostedServerRuntimeConfig | None = None,
    *,
    a2a_token_verifier: A2ATokenVerifier | None = None,
    a2a_proxy_transport: httpx.AsyncBaseTransport | None = None,
    introspection_transport: httpx.AsyncBaseTransport | None = None,
) -> Starlette:
    runtime = runtime or hosted_runtime_config_from_env()
    server = create_hosted_server(runtime, introspection_transport=introspection_transport)
    resource_aliases = (
        HOSTED_MCP_RESOURCE_URLS
        if hosted_mcp_resource_url(runtime.resource_base_url, runtime.mcp_path) in HOSTED_MCP_RESOURCE_URLS
        else ()
    )
    resource_metadata_urls = {
        urlparse(resource).netloc: str(build_resource_metadata_url(AnyHttpUrl(resource)))
        for resource in resource_aliases
    }
    app = server.http_app(
        path=runtime.mcp_path,
        middleware=hosted_http_middleware(
            runtime.allowed_origins,
            runtime.scopes_supported,
            resource_metadata_urls=resource_metadata_urls,
            resource_path=runtime.mcp_path,
        ),
        stateless_http=runtime.stateless_http,
        transport="http",
    )
    metadata_path = "/.well-known/oauth-protected-resource"
    mcp_metadata_route = next(
        route for route in app.router.routes if isinstance(route, Route) and route.path.startswith(metadata_path)
    )
    mcp_hostname = urlparse(runtime.resource_base_url).hostname
    assert mcp_hostname is not None
    metadata_routes_by_host: dict[str, Route] = {}
    if resource_aliases:
        auth = server.auth
        assert isinstance(auth, RemoteAuthProvider)
        for resource in resource_aliases:
            metadata_routes_by_host[urlparse(resource).netloc] = create_protected_resource_routes(
                resource_url=AnyHttpUrl(resource),
                authorization_servers=auth.authorization_servers,
                scopes_supported=auth.scopes_supported,
                resource_name=auth.resource_name,
                resource_documentation=auth.resource_documentation,
            )[0]

    async def mcp_resource_metadata(request: Request) -> ASGIApp:
        return metadata_routes_by_host.get(request.url.netloc.lower(), mcp_metadata_route).handle

    if metadata_routes_by_host:
        scoped_metadata_route = Route(mcp_metadata_route.path, endpoint=mcp_resource_metadata, methods=[])
        app.router.routes = [
            scoped_metadata_route if route is mcp_metadata_route else route for route in app.router.routes
        ]

    manifests = []
    for surface in HOSTED_SURFACES:
        surface_config = hosted_surface_config(surface, runtime)
        document = prepare_for_fastmcp(load_spec(surface_config), base_url=surface_config.api_base_url)
        manifests.append(build_hosted_operation_manifest(document, surface))

    a2a_components_by_host = {}
    for resource in A2A_IDENTITIES:
        a2a_components_by_host[urlparse(resource).netloc] = build_a2a_http_components(
            manifests=tuple(manifests),
            token_verifier=a2a_token_verifier or JWTVerifier(
                jwks_uri=runtime.jwks_uri,
                issuer=runtime.issuer,
                audience=resource,
            ),
            proxy_config=HostedProxyConfig(
                proxy_url=runtime.proxy_url,
                upstream_base_url=resource,
                internal_bearer_token=runtime.internal_bearer_token,
                resource=resource,
                protocol="a2a",
            ),
            proxy_transport=a2a_proxy_transport,
        )
    legacy_a2a = a2a_components_by_host[urlparse(A2A_RESOURCE_URL).netloc]
    a2a_routes_by_host = {
        host: {route.path: route for route in components.routes if isinstance(route, Route)}
        for host, components in a2a_components_by_host.items()
    }
    legacy_a2a_routes = a2a_routes_by_host[urlparse(A2A_RESOURCE_URL).netloc]

    async def a2a_route(request: Request) -> ASGIApp:
        routes = a2a_routes_by_host.get(request.url.netloc.lower(), legacy_a2a_routes)
        return routes[request.url.path].handle

    a2a_metadata_route = next(
        route for route in legacy_a2a.routes if isinstance(route, Route) and route.path == metadata_path
    )

    async def root_resource_metadata(request: Request) -> ASGIApp:
        if request.url.netloc.lower() in metadata_routes_by_host:
            return await mcp_resource_metadata(request)
        if not metadata_routes_by_host and request.url.hostname == mcp_hostname:
            return mcp_metadata_route.handle
        return await a2a_route(request)

    # Let the selected resource route own method validation and its Allow header.
    root_metadata_route = Route(metadata_path, endpoint=root_resource_metadata, methods=[])
    app.router.routes[0:0] = [
        root_metadata_route if route is a2a_metadata_route else Route(route.path, endpoint=a2a_route, methods=[])
        for route in legacy_a2a.routes
        if isinstance(route, Route)
    ]

    original_lifespan = app.router.lifespan_context

    @asynccontextmanager
    async def hosted_lifespan(application: Starlette) -> AsyncIterator[None]:
        try:
            async with original_lifespan(application):
                yield
        finally:
            for components in a2a_components_by_host.values():
                await components.request_handler.aclose()
                await components.proxy.aclose()

    app.router.lifespan_context = hosted_lifespan
    if not runtime.mcp_enabled:
        mcp_hosts = {urlparse(resource).netloc for resource in (*resource_aliases, runtime.resource_base_url)}
        app.add_middleware(McpSwitchedOff, mcp_path=runtime.mcp_path, mcp_hosts=frozenset(mcp_hosts))
    return app


class McpSwitchedOff:
    """qubrics/qubrics#1391: answers 404 for MCP, on any host, and for everything on an MCP hostname but health."""

    def __init__(self, app: ASGIApp, *, mcp_path: str, mcp_hosts: frozenset[str]) -> None:
        self.app = app
        self.mcp_path = mcp_path.rstrip("/") or "/"
        self.mcp_hosts = mcp_hosts

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "http":
            request = Request(scope)
            path = request.url.path.rstrip("/") or "/"
            on_mcp_host = request.url.netloc.lower() in self.mcp_hosts and path != "/health"
            if path == self.mcp_path or path.startswith(f"{self.mcp_path}/") or on_mcp_host:
                await PlainTextResponse("Not Found", status_code=404)(scope, receive, send)
                return
        await self.app(scope, receive, send)


def hosted_http_middleware(
    allowed_origins: Sequence[str] | None = None,
    challenge_scopes: Sequence[str] = HOSTED_MCP_DISCOVERY_SCOPES,
    *,
    resource_metadata_urls: Mapping[str, str] | None = None,
    resource_path: str = DEFAULT_MCP_PATH,
) -> list[Middleware]:
    origins = normalise_hosted_allowed_origins(
        allowed_origins or default_hosted_allowed_origins(DEFAULT_MCP_APP_ORIGIN)
    )
    return [
        posthog_exception_middleware(),
        Middleware(OriginGuardMiddleware, allowed_origins=origins),
        Middleware(MCPHeaderGuardMiddleware, allowed_preflight_headers=HOSTED_CORS_ALLOWED_HEADERS),
        Middleware(
            BearerScopeChallengeMiddleware,
            scopes=challenge_scopes,
            resource_metadata_urls=resource_metadata_urls,
            resource_path=resource_path,
        ),
        Middleware(
            CORSMiddleware,
            allow_origins=list(origins),
            allow_methods=HOSTED_CORS_ALLOWED_METHODS,
            allow_headers=["*"],
            expose_headers=HOSTED_CORS_EXPOSE_HEADERS,
            allow_credentials=False,
        )
    ]


def hosted_surface_config(surface: Surface, runtime: HostedServerRuntimeConfig) -> ServerConfig:
    base = config_from_env((surface,), api_key=None, require_api_key=False)
    return ServerConfig(
        surfaces=(surface,),
        api_key=None,
        api_keys={},
        app_base_url=base.app_base_url,
        sending_base_url=base.sending_base_url,
        transport="http",
        host=runtime.host,
        port=runtime.port,
        path=runtime.mcp_path,
        openapi_input_dir=base.openapi_input_dir,
        app_openapi=base.app_openapi,
        sending_openapi=base.sending_openapi,
        allowed_origins=base.allowed_origins,
        http_bearer_token=None,
        allow_unauthenticated_http=True,
        timeout_seconds=base.timeout_seconds,
        stateless_http=runtime.stateless_http,
        retry=base.retry,
    )


def default_hosted_allowed_origins(app_origin: str) -> tuple[str, ...]:
    if app_origin in ("https://app.qubrics.com", "https://app.sendmux.ai"):
        twin = "https://app.sendmux.ai" if app_origin == "https://app.qubrics.com" else "https://app.qubrics.com"
        return (app_origin, twin)
    return (app_origin,)


def normalise_hosted_allowed_origins(origins: Sequence[str]) -> tuple[str, ...]:
    normalised = tuple(dict.fromkeys(origin for origin in origins if origin))
    if "*" in normalised:
        raise ValueError("Hosted MCP requires explicit allowed origins; wildcard '*' is not allowed.")
    return normalised


def origin_from_url(value: str) -> str:
    parsed = urlparse(value)
    if not parsed.scheme or not parsed.netloc:
        return DEFAULT_MCP_APP_ORIGIN
    return f"{parsed.scheme}://{parsed.netloc}"
