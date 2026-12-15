from typing import Any

import pytest
import urllib3

from qubrics.langchain import QubricsToolkit


class Captured(Exception):
    pass


def test_integration_key_reaches_mailbox_and_sending(monkeypatch: Any) -> None:
    urls: list[str] = []

    def request(_pool: Any, _method: str, url: str, **kwargs: Any) -> None:
        assert kwargs["headers"]["Authorization"] == "Bearer smx_int_test"
        urls.append(url)
        raise Captured

    monkeypatch.setattr(urllib3.PoolManager, "request", request)
    tools = {tool.name: tool for tool in QubricsToolkit(api_key="smx_int_test", default_from="sender@example.test").get_tools()}

    with pytest.raises(Captured):
        tools["send_email"].invoke({"to": "reader@example.test", "subject": "Hi", "text": "Hello"})
    with pytest.raises(Captured):
        tools["list_messages"].invoke({})
    assert len(urls) == 2

    with pytest.raises(ValueError, match="Expected a smx_mbx_"):
        QubricsToolkit(api_key="smx_root_test").get_tools()
