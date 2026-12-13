from __future__ import annotations

import pytest

from qubrics.mcp.config import ServerConfig, Surface
from qubrics.mcp.server import create_server


@pytest.mark.parametrize("surface", ["mailbox", "sending"])
def test_integration_key_starts_mailbox_and_sending_servers(surface: Surface) -> None:
    create_server(ServerConfig(surfaces=(surface,), api_key="smx_int_test"))

    with pytest.raises(ValueError, match="Expected a smx_mbx_"):
        create_server(ServerConfig(surfaces=(surface,), api_key="smx_root_test"))
