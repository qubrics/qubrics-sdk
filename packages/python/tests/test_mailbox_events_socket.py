from __future__ import annotations

import asyncio
import json

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from pathlib import Path
from threading import Thread
from typing import Any

import pytest

from websockets.sync.server import Server, ServerConnection, serve

import qubrics.mailbox.events_socket as socket_module
from qubrics.mailbox import create_mailbox_client
from qubrics.mailbox.events_socket import (
    CLOSE_CREDENTIAL_REVOKED,
    CLOSE_SERVICE_RESTARTING,
    CLOSE_SLOW_CLIENT,
    ERROR_CODES,
    EVENT_TYPES,
    AsyncMailboxEventSocket,
    MailboxEventSocket,
    MailboxSocketAuthError,
    MailboxSocketError,
    MailboxSocketEvent,
    MailboxSocketOtherEvent,
    MailboxSocketRefusedError,
    MailboxSocketSubscribed,
    MailboxSocketSyncRequired,
)

ASYNCAPI = json.loads((Path(__file__).parent / "fixtures" / "asyncapi-mailbox-events.json").read_text())

Script = Callable[[ServerConnection, list[dict[str, Any]]], None]


def event_frame(event_id: str, mailbox_id: str = "mbx_1") -> str:
    return json.dumps({
        "type": "event",
        "id": event_id,
        "event_type": "message.received",
        "data": {
            "event_type": "message.received",
            "mailbox_id": mailbox_id,
            "message_id": "msg_1",
            "message_id_kind": "provider",
            "occurred_at": "2026-12-20T00:00:00.000Z",
            "recipients": ["agent@example.com"],
            "sender": "sender@example.com",
            "team_public_id": "team_1",
            "message": None,
            "is_spam": False,
        },
    })


def subscribed_frame(frame: dict[str, Any]) -> str:
    granted = {"mailbox_ids": frame["mailbox_ids"]} if "mailbox_ids" in frame else {"all_mailboxes": True}
    return json.dumps({"type": "subscribed", **granted, "event_types": frame.get("event_types", list(EVENT_TYPES))})


def accept(ws: ServerConnection, received: list[dict[str, Any]]) -> dict[str, Any]:
    frame = json.loads(ws.recv())
    received.append(frame)
    ws.send(subscribed_frame(frame))
    return frame


@contextmanager
def fake_server(*scripts: Script | int) -> Iterator[tuple[str, list[dict[str, Any]], list[str]]]:
    """Each connection takes the next script; an int refuses the upgrade with that status."""
    queue = list(scripts)
    received: list[dict[str, Any]] = []
    seen: list[str] = []

    def process_request(connection: ServerConnection, request: Any) -> Any:
        seen.append(f"{request.path} {request.headers.get('Authorization')}")
        if not queue:
            return connection.respond(401, "script exhausted\n")  # an unexpected reconnect fails fast
        status = queue[0]
        if isinstance(status, int):
            queue.pop(0)
            response = connection.respond(status, '{"error":"refused"}\n')
            response.headers["Retry-After"] = "0"
            return response
        return None

    def handler(ws: ServerConnection) -> None:
        script = queue.pop(0)
        assert not isinstance(script, int)
        script(ws, received)

    server: Server = serve(handler, "127.0.0.1", 0, process_request=process_request)
    thread = Thread(target=server.serve_forever)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.socket.getsockname()[1]}/api/v1", received, seen
    finally:
        server.shutdown()
        thread.join(timeout=5)


@pytest.fixture(autouse=True)
def no_backoff(monkeypatch: pytest.MonkeyPatch) -> list[float]:
    delays: list[float] = []

    async def async_sleep(delay: float) -> None:
        delays.append(delay)

    monkeypatch.setattr(socket_module, "_sleep", delays.append)
    monkeypatch.setattr(socket_module, "_async_sleep", async_sleep)
    return delays


def client(url: str) -> Any:
    return create_mailbox_client(api_key="smx_mbx_test", base_url=url)


def test_event_types_close_codes_and_error_codes_match_the_protocol_description() -> None:
    subscribe = ASYNCAPI["components"]["messages"]["subscribe"]["payload"]["properties"]
    assert set(EVENT_TYPES) == set(subscribe["event_types"]["items"]["enum"])
    events = {m["payload"]["properties"]["event_type"]["const"] for m in ASYNCAPI["components"]["messages"].values() if m["payload"].get("properties", {}).get("type", {}).get("const") == "event"}
    assert set(EVENT_TYPES) == events
    close_codes = {c["code"]: c["reason"] for c in ASYNCAPI["channels"]["mailboxEvents"]["x-close-codes"]}
    assert close_codes[CLOSE_CREDENTIAL_REVOKED] == "credential expired or revoked"
    assert close_codes[CLOSE_SLOW_CLIENT] == "slow client"
    assert close_codes[CLOSE_SERVICE_RESTARTING] == "service restarting"
    assert set(ERROR_CODES) == set(ASYNCAPI["components"]["messages"]["error"]["payload"]["properties"]["code"]["enum"])


def test_yields_a_frame_for_every_catalogue_type() -> None:
    catalogue = ASYNCAPI["components"]["messages"]["subscribe"]["payload"]["properties"]["event_types"]["items"]["enum"]
    other_data: dict[str, Any] = {
        "mailbox.changed": {"mailbox_id": "mbx_1", "types": ["messages"], "states": {"messages": "s1"}, "changed_at": "2026-12-20T00:00:00.000Z"},
        "message.sent": {"mailbox_id": "mbx_1", "message_id": "msg_1", "sender": "a@example.com", "recipients": ["b@example.com"], "occurred_at": "2026-12-20T00:00:00.000Z"},
    }

    def frame_for(event_type: str) -> str:
        if event_type in ("message.received", "message.received.spam"):
            return event_frame(f"evt_{event_type}").replace('"message.received"', f'"{event_type}"')
        data = other_data.get(event_type, {"mailbox_id": "mbx_1", "recipients": ["b@example.com"], "message": None})
        return json.dumps({"type": "event", "id": f"evt_{event_type}", "event_type": event_type, "data": data})

    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        for event_type in catalogue:
            ws.send(frame_for(event_type))
        ws.send(json.dumps({"type": "sync_required"}))
        ws.recv()

    with fake_server(script) as (url, _received, _seen):
        with MailboxEventSocket(client(url)) as sock:
            next(sock)
            frames = list(iter(lambda: next(sock), MailboxSocketSyncRequired()))

    events = [f for f in frames if isinstance(f, (MailboxSocketEvent, MailboxSocketOtherEvent))]
    assert [f.event_type for f in events] == catalogue
    assert all(isinstance(f, MailboxSocketEvent) for f in events[:2])
    by_type = {f.event_type: f.data for f in events}
    for event_type, data in other_data.items():
        assert by_type[event_type] == data
    assert sock.last_event_id == f"evt_{catalogue[-1]}"


@pytest.mark.parametrize("base_url,expected", [
    (None, "wss://app.qubrics.com/api/v1/mailbox/events"),
    ("https://api.qubrics.com/v1/", "wss://app.qubrics.com/api/v1/mailbox/events"),
    ("https://custom.fixture.test/api/v1", "wss://custom.fixture.test/api/v1/mailbox/events"),
])
def test_default_base_url_connects_to_the_events_host(
    monkeypatch: pytest.MonkeyPatch, base_url: str | None, expected: str,
) -> None:
    class Connecting(Exception):
        pass

    def refuse(url: str, **_: Any) -> None:
        raise Connecting(url)

    for family in ("QUBRICS", "SENDMUX"):
        monkeypatch.delenv(f"{family}_BASE_URL", raising=False)
    monkeypatch.setattr(socket_module, "connect", refuse)
    with create_mailbox_client(api_key="smx_mbx_test", base_url=base_url) as api_client:
        with pytest.raises(Connecting) as connecting:
            next(MailboxEventSocket(api_client))
    assert str(connecting.value) == expected


def test_subscribes_with_bearer_and_yields_typed_frames() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.send(event_frame("evt_1"))
        ws.send(json.dumps({"type": "sync_required"}))
        ws.recv()

    with fake_server(script) as (url, received, seen):
        with MailboxEventSocket(client(url), mailbox_ids=["mbx_1"], event_types=["message.received"]) as sock:
            frames = [next(sock), next(sock), next(sock)]

    assert seen == ["/api/v1/mailbox/events Bearer smx_mbx_test"]
    assert received == [{"type": "subscribe", "mailbox_ids": ["mbx_1"], "event_types": ["message.received"]}]
    assert frames[0] == MailboxSocketSubscribed(mailbox_ids=["mbx_1"], event_types=["message.received"])
    assert isinstance(frames[1], MailboxSocketEvent)
    assert frames[1].id == "evt_1" and frames[1].data.mailbox_id == "mbx_1"
    assert frames[2] == MailboxSocketSyncRequired()
    assert sock.last_event_id == "evt_1"


def test_subscribe_without_lists_follows_all_mailboxes_and_types() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.recv()

    with fake_server(script) as (url, received, _):
        with MailboxEventSocket(client(url)) as sock:
            assert next(sock) == MailboxSocketSubscribed(mailbox_ids=None, event_types=list(EVENT_TYPES))

    assert received == [{"type": "subscribe"}]


def test_a_later_subscribe_replaces_the_earlier_one() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        accept(ws, received)
        ws.send(event_frame("evt_2", "mbx_2"))
        ws.recv()

    with fake_server(script) as (url, received, _):
        with MailboxEventSocket(client(url), mailbox_ids=["mbx_1"]) as sock:
            next(sock)
            sock.subscribe(mailbox_ids=["mbx_2"])
            assert next(sock) == MailboxSocketSubscribed(mailbox_ids=["mbx_2"], event_types=list(EVENT_TYPES))
            event = next(sock)

    assert [frame.get("mailbox_ids") for frame in received] == [["mbx_1"], ["mbx_2"]]
    assert isinstance(event, MailboxSocketEvent) and event.data.mailbox_id == "mbx_2"


def test_an_error_keeps_the_earlier_subscription_for_resume() -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        received.append(json.loads(ws.recv()))
        ws.send(json.dumps({"type": "error", "code": "mailbox_not_readable", "message": "Cannot read mbx_x."}))
        ws.send(event_frame("evt_1"))
        ws.close(CLOSE_SLOW_CLIENT, "slow client")

    def second(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.recv()

    with fake_server(first, second) as (url, received, _):
        with MailboxEventSocket(client(url), mailbox_ids=["mbx_1"]) as sock:
            next(sock)
            sock.subscribe(mailbox_ids=["mbx_x"])
            assert next(sock) == MailboxSocketError(code="mailbox_not_readable", message="Cannot read mbx_x.")
            next(sock)
            next(sock)

    assert received[-1] == {"type": "subscribe", "mailbox_ids": ["mbx_1"], "last_event_id": "evt_1"}


def test_slow_client_close_resumes_with_backoff_and_last_event_id(no_backoff: list[float]) -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.send(event_frame("evt_7"))
        ws.close(CLOSE_SLOW_CLIENT, "slow client")

    def second(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.send(event_frame("evt_8"))
        ws.recv()

    with fake_server(first, second) as (url, received, _):
        with MailboxEventSocket(client(url), event_types=["message.received"], last_event_id="evt_6") as sock:
            ids = [getattr(next(sock), "id", None) for _ in range(4)]

    assert ids == [None, "evt_7", None, "evt_8"]
    assert received == [
        {"type": "subscribe", "event_types": ["message.received"], "last_event_id": "evt_6"},
        {"type": "subscribe", "event_types": ["message.received"], "last_event_id": "evt_7"},
    ]
    assert len(no_backoff) == 1 and 0 <= no_backoff[0] <= 1


def test_restart_close_reconnects_at_once_and_refused_upgrade_backs_off(no_backoff: list[float]) -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.close(CLOSE_SERVICE_RESTARTING, "service restarting")

    def last(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.recv()

    with fake_server(first, 503, last) as (url, received, seen):
        with MailboxEventSocket(client(url)) as sock:
            next(sock)
            next(sock)

    assert len(seen) == 3 and len(received) == 2
    assert no_backoff[0] == 0 and 0 < no_backoff[1] <= 1 and len(no_backoff) == 2


def test_credential_revoked_close_stops_without_reconnecting() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.close(CLOSE_CREDENTIAL_REVOKED, "credential expired or revoked")

    with fake_server(script) as (url, _, seen):
        with MailboxEventSocket(client(url)) as sock:
            next(sock)
            with pytest.raises(MailboxSocketAuthError) as raised:
                next(sock)

    assert raised.value.code == CLOSE_CREDENTIAL_REVOKED
    assert len(seen) == 1


def test_refused_credential_stops_without_reconnecting() -> None:
    with fake_server(401) as (url, _, seen):
        with pytest.raises(MailboxSocketAuthError) as raised:
            next(MailboxEventSocket(client(url)))

    assert raised.value.code == 401
    assert len(seen) == 1


def test_permanent_refusal_stops_without_reconnecting() -> None:
    with fake_server(404) as (url, _, seen):
        with pytest.raises(MailboxSocketRefusedError) as raised:
            next(MailboxEventSocket(client(url)))

    assert raised.value.code == 404
    assert len(seen) == 1


def test_an_unparseable_event_does_not_move_last_event_id() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        frame = json.loads(event_frame("evt_7"))
        frame["data"]["message_id_kind"] = "unknown"
        ws.send(json.dumps(frame))
        ws.recv()

    with fake_server(script) as (url, _, _seen):
        with MailboxEventSocket(client(url), last_event_id="evt_6") as sock:
            next(sock)
            with pytest.raises(ValueError):
                next(sock)
            assert sock.last_event_id == "evt_6"


def test_a_refused_resume_restores_the_accepted_subscription() -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        received.append(json.loads(ws.recv()))
        ws.close(CLOSE_SLOW_CLIENT, "slow client")

    def second(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        received.append(json.loads(ws.recv()))
        ws.send(json.dumps({"type": "error", "code": "mailbox_not_readable", "message": "No."}))
        accept(ws, received)
        ws.recv()

    with fake_server(first, second) as (url, received, _):
        with MailboxEventSocket(client(url), mailbox_ids=["mbx_a"]) as sock:
            next(sock)
            sock.subscribe(mailbox_ids=["mbx_b"])
            assert isinstance(next(sock), MailboxSocketError)
            assert next(sock) == MailboxSocketSubscribed(mailbox_ids=["mbx_a"], event_types=list(EVENT_TYPES))

    assert [frame["mailbox_ids"] for frame in received] == [["mbx_a"], ["mbx_b"], ["mbx_b"], ["mbx_a"]]


def test_replies_are_matched_to_subscribes_in_order() -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        b, c = json.loads(ws.recv()), json.loads(ws.recv())
        received.extend([b, c])
        ws.send(subscribed_frame(b))
        ws.send(json.dumps({"type": "error", "code": "mailbox_not_readable", "message": "No."}))
        ws.close(CLOSE_SLOW_CLIENT, "slow client")

    def second(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.recv()

    with fake_server(first, second) as (url, received, _):
        with MailboxEventSocket(client(url), mailbox_ids=["mbx_a"]) as sock:
            next(sock)
            sock.subscribe(mailbox_ids=["mbx_b"])
            sock.subscribe(mailbox_ids=["mbx_c"])
            next(sock)
            assert isinstance(next(sock), MailboxSocketError)
            next(sock)

    assert received[-1] == {"type": "subscribe", "mailbox_ids": ["mbx_b"]}


def test_close_ends_iteration() -> None:
    def script(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.recv()

    with fake_server(script) as (url, _, _seen):
        sock = MailboxEventSocket(client(url))
        next(sock)
        sock.close()
        assert list(sock) == []


def test_async_socket_subscribes_replaces_and_resumes(no_backoff: list[float]) -> None:
    def first(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        accept(ws, received)
        ws.send(event_frame("evt_3", "mbx_2"))
        ws.close(CLOSE_SLOW_CLIENT, "slow client")

    def second(ws: ServerConnection, received: list[dict[str, Any]]) -> None:
        accept(ws, received)
        ws.send(json.dumps({"type": "sync_required"}))
        ws.recv()

    async def run(url: str) -> list[Any]:
        frames: list[Any] = []
        async with AsyncMailboxEventSocket(client(url), mailbox_ids=["mbx_1"]) as sock:
            async for frame in sock:
                frames.append(frame)
                if len(frames) == 1:
                    await sock.subscribe(mailbox_ids=["mbx_2"])
                if isinstance(frame, MailboxSocketSyncRequired):
                    break
        return frames

    with fake_server(first, second) as (url, received, _):
        frames = asyncio.run(run(url))

    assert [type(frame) for frame in frames] == [
        MailboxSocketSubscribed, MailboxSocketSubscribed, MailboxSocketEvent, MailboxSocketSubscribed, MailboxSocketSyncRequired,
    ]
    assert received[-1] == {"type": "subscribe", "mailbox_ids": ["mbx_2"], "last_event_id": "evt_3"}
    assert len(no_backoff) == 1
