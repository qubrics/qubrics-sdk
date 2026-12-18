from __future__ import annotations

from pathlib import Path
from urllib.parse import urlparse

import pytest

from qubrics.mcp.hosted import hosted_runtime_config_from_env

tomllib = pytest.importorskip("tomllib")  # Python 3.11+; mypy checks this package as 3.10

FLY_CONFIG = tomllib.loads((Path(__file__).parents[4] / "fly.toml").read_text())


def test_fly_app_serves_flycast_with_one_machine_always_running() -> None:
    service = FLY_CONFIG["http_service"]

    assert FLY_CONFIG["app"] == "qubrics-mcp"
    assert service["force_https"] is False
    assert service["auto_start_machines"] is True
    assert service["auto_stop_machines"] == "stop"
    assert service["min_machines_running"] == 1


def test_fly_env_reaches_the_app_privately_and_holds_no_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    env = FLY_CONFIG["env"]
    assert not {"INTERNAL_API_SECRET", "POSTHOG_PROJECT_TOKEN"} & env.keys()
    for name, value in env.items():
        monkeypatch.setenv(name, value)

    runtime = hosted_runtime_config_from_env()

    assert urlparse(runtime.jwks_uri).hostname == "qubrics-app.flycast"
    assert urlparse(runtime.proxy_url).hostname == "qubrics-app.flycast"
    assert urlparse(runtime.introspection_url).hostname == "qubrics-app.flycast"
