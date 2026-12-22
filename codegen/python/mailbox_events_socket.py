"""Live mailbox events over the WebSocket at ``/mailbox/events``.

``MailboxEventSocket`` (blocking iterator) and ``AsyncMailboxEventSocket`` (async iterator) connect,
subscribe, yield typed frames and reconnect with jittered backoff and ``last_event_id`` on their own.
A close for an expired or revoked credential, or a refused credential, raises ``MailboxSocketAuthError``.
"""

from __future__ import annotations

import asyncio
import json
import random
import ssl
import time

from collections.abc import AsyncGenerator, Generator
from dataclasses import dataclass
from typing import Any, Union

from websockets.asyncio.connection import Connection as AsyncConnection
from websockets.asyncio.client import connect as async_connect
from websockets.exceptions import ConnectionClosed, InvalidHandshake, InvalidStatus
from websockets.sync.client import connect
from websockets.sync.connection import Connection

from qubrics.mailbox.api_client import ApiClient
from qubrics.mailbox.models.mailbox_realtime_event import MailboxRealtimeEvent

# Checked against the published protocol description by the SDK tests.
EVENT_TYPES = (
    "message.received",
    "message.received.spam",
    "message.delivered",
    "message.bounced",
    "message.complained",
    "message.rejected",
    "message.delivery_delayed",
    "mailbox.changed",
    "message.sent",
)
# Incoming mail carries a MailboxRealtimeEvent; every other type yields its `data` object as sent.
MESSAGE_EVENT_TYPES = ("message.received", "message.received.spam")
ERROR_CODES = (
    "invalid_message",
    "unknown_event_type",
    "too_many_mailboxes",
    "mailbox_not_readable",
    "mailbox_not_active",
    "authentication_required",
    "service_unavailable",
)
CLOSE_SERVICE_RESTARTING = 1012
CLOSE_CREDENTIAL_REVOKED = 4001
CLOSE_SLOW_CLIENT = 4008

_sleep = time.sleep
_async_sleep = asyncio.sleep


@dataclass(frozen=True)
class MailboxSocketSubscribed:
    """The subscription now in force. ``mailbox_ids`` is None when it follows every readable mailbox."""

    mailbox_ids: list[str] | None
    event_types: list[str]


@dataclass(frozen=True)
class MailboxSocketEvent:
    """An incoming-mail event: ``message.received`` or ``message.received.spam``."""

    id: str
    event_type: str
    data: MailboxRealtimeEvent


@dataclass(frozen=True)
class MailboxSocketOtherEvent:
    """Any other catalogue event, with its ``data`` object as sent (see the protocol description)."""

    id: str
    event_type: str
    data: dict[str, Any]


@dataclass(frozen=True)
class MailboxSocketSyncRequired:
    """Missed events cannot be replayed: call ``GET /mailbox/changes``, then carry on."""


@dataclass(frozen=True)
class MailboxSocketError:
    """The server refused a message; the earlier subscription stays in force."""

    code: str
    message: str


MailboxSocketFrame = Union[
    MailboxSocketSubscribed, MailboxSocketEvent, MailboxSocketOtherEvent, MailboxSocketSyncRequired, MailboxSocketError
]


class MailboxSocketRefusedError(Exception):
    """The server refused the connection for good (an HTTP 4xx other than 408 or 429). Retrying will not help."""

    def __init__(self, code: int, reason: str) -> None:
        super().__init__(f"{code} {reason}")
        self.code = code
        self.reason = reason


class MailboxSocketAuthError(MailboxSocketRefusedError):
    """The credential was refused (HTTP 401/403) or expired or was revoked (close 4001). Do not reconnect with it."""


class _Session:
    def __init__(
        self,
        api_client: ApiClient,
        *,
        mailbox_ids: list[str] | None,
        event_types: list[str] | None,
        last_event_id: str | None,
        max_backoff: float,
    ) -> None:
        self.api_client = api_client
        host = api_client.configuration.host.rstrip("/")
        # api.qubrics.com does not serve mailbox events; the app host does.
        if host == "https://api.qubrics.com/v1":
            host = "https://app.qubrics.com/api/v1"
        self.url = "ws" + host[4:] + "/mailbox/events" if host.startswith("http") else host + "/mailbox/events"
        self.ssl: ssl.SSLContext | None = None
        if self.url.startswith("wss://"):
            self.ssl = ssl.create_default_context(cafile=api_client.configuration.ssl_ca_cert)
        self.requested = _subscription(mailbox_ids, event_types)
        self.confirmed: dict[str, Any] | None = None  # the last subscription the server accepted
        self.pending: list[dict[str, Any]] = []  # subscribes sent on this connection, oldest first
        self.in_force = False  # this connection has an accepted subscription
        self.resend = False  # re-send `confirmed`: this connection's only subscribe was refused
        self.last_event_id = last_event_id
        self.max_backoff = max_backoff
        self.attempt = 0
        self.closed = False

    def headers(self) -> dict[str, str]:
        headers: dict[str, str] = {}
        self.api_client.update_params_for_auth(headers, [], ["bearerAuth"], "/mailbox/events", "GET", None)
        return headers

    def connected(self) -> str:
        self.pending = []
        self.in_force = False
        self.resend = False
        return self.subscribe_message(resume=True)

    def subscribe_message(self, *, resume: bool) -> str:
        self.pending.append(self.requested)
        message = {"type": "subscribe", **self.requested}
        if resume and self.last_event_id:
            message["last_event_id"] = self.last_event_id
        return json.dumps(message)

    def backoff(self) -> float:
        delay = random.uniform(0, min(self.max_backoff, 2.0**self.attempt))
        self.attempt += 1
        return delay

    def delay_after_close(self, exc: ConnectionClosed) -> float:
        code = exc.rcvd.code if exc.rcvd else None
        if code == CLOSE_CREDENTIAL_REVOKED:
            raise MailboxSocketAuthError(code, exc.rcvd.reason if exc.rcvd else "") from exc
        return 0.0 if code == CLOSE_SERVICE_RESTARTING else self.backoff()

    def delay_after_refusal(self, exc: InvalidStatus) -> float:
        status = exc.response.status_code
        if status in (401, 403):
            raise MailboxSocketAuthError(status, exc.response.reason_phrase) from exc
        if 400 <= status < 500 and status not in (408, 429):
            raise MailboxSocketRefusedError(status, exc.response.reason_phrase) from exc
        retry_after = exc.response.headers.get("Retry-After", "")
        return max(self.backoff(), float(retry_after) if retry_after.isdigit() else 0.0)

    def frame(self, raw: str | bytes) -> MailboxSocketFrame | None:
        message = json.loads(raw)
        kind = message.get("type")
        if kind == "event":
            if message["event_type"] not in EVENT_TYPES:
                self.last_event_id = message["id"]
                return None  # newer server type this SDK does not model yet
            # A frame that fails to parse raises before last_event_id moves, so a resume replays it.
            if message["event_type"] not in MESSAGE_EVENT_TYPES:
                if not isinstance(message["data"], dict):
                    raise ValueError("Mailbox socket event data was not an object.")
                self.last_event_id = message["id"]
                return MailboxSocketOtherEvent(id=message["id"], event_type=message["event_type"], data=message["data"])
            data = MailboxRealtimeEvent.from_dict(message["data"])
            if data is None:
                raise ValueError("Mailbox socket event data was empty.")
            self.last_event_id = message["id"]
            return MailboxSocketEvent(id=message["id"], event_type=message["event_type"], data=data)
        if kind == "subscribed":
            self.confirmed = self.pending.pop(0) if self.pending else self.requested
            self.in_force = True
            self.attempt = 0
            return MailboxSocketSubscribed(mailbox_ids=message.get("mailbox_ids"), event_types=message["event_types"])
        if kind == "sync_required":
            return MailboxSocketSyncRequired()
        if kind == "error":
            refused = self.pending.pop(0) if self.pending else None
            if not self.pending and self.confirmed is not None:
                self.requested = self.confirmed
                self.resend = not self.in_force and refused != self.confirmed
            return MailboxSocketError(code=message["code"], message=message["message"])
        return None


def _subscription(mailbox_ids: list[str] | None, event_types: list[str] | None) -> dict[str, Any]:
    subscription: dict[str, Any] = {}
    if mailbox_ids is not None:
        subscription["mailbox_ids"] = list(mailbox_ids)
    if event_types is not None:
        subscription["event_types"] = list(event_types)
    return subscription


class MailboxEventSocket:
    """Blocking socket client: ``for frame in MailboxEventSocket(client, mailbox_ids=[...]): ...``.

    Leave ``mailbox_ids`` out to follow every mailbox the credential can read, and ``event_types`` out for every type.
    ``close()`` may be called from another thread.
    """

    def __init__(
        self,
        api_client: ApiClient,
        *,
        mailbox_ids: list[str] | None = None,
        event_types: list[str] | None = None,
        last_event_id: str | None = None,
        max_backoff: float = 30.0,
    ) -> None:
        self._session = _Session(
            api_client, mailbox_ids=mailbox_ids, event_types=event_types, last_event_id=last_event_id, max_backoff=max_backoff,
        )
        self._ws: Connection | None = None
        self._frames = self._run()

    @property
    def last_event_id(self) -> str | None:
        return self._session.last_event_id

    def subscribe(self, *, mailbox_ids: list[str] | None = None, event_types: list[str] | None = None) -> None:
        """Replace the subscription whole; the server answers with ``subscribed`` or ``error``."""
        self._session.requested = _subscription(mailbox_ids, event_types)
        ws = self._ws
        if ws is not None:
            try:
                ws.send(self._session.subscribe_message(resume=False))
            except ConnectionClosed:
                pass  # the reconnect sends it

    def close(self) -> None:
        self._session.closed = True
        ws = self._ws
        if ws is not None:
            ws.close()

    def __iter__(self) -> MailboxEventSocket:
        return self

    def __next__(self) -> MailboxSocketFrame:
        return next(self._frames)

    def __enter__(self) -> MailboxEventSocket:
        return self

    def __exit__(self, *_: object) -> None:
        self.close()
        self._frames.close()

    def _run(self) -> Generator[MailboxSocketFrame, None, None]:
        session = self._session
        while not session.closed:
            try:
                with connect(session.url, additional_headers=session.headers(), ssl=session.ssl) as ws:
                    self._ws = ws
                    if session.closed:  # close() ran during the handshake
                        return
                    try:
                        ws.send(session.connected())
                        while True:
                            frame = session.frame(ws.recv())
                            if session.resend:
                                session.resend = False
                                ws.send(session.subscribe_message(resume=True))
                            if frame is not None:
                                yield frame
                    except ConnectionClosed as exc:
                        delay = session.delay_after_close(exc)
                    finally:
                        self._ws = None
            except InvalidStatus as exc:
                delay = session.delay_after_refusal(exc)
            except (OSError, InvalidHandshake, TimeoutError):
                delay = session.backoff()
            if not session.closed:
                _sleep(delay)


class AsyncMailboxEventSocket:
    """Async socket client: ``async for frame in AsyncMailboxEventSocket(client): ...``. Same arguments as ``MailboxEventSocket``."""

    def __init__(
        self,
        api_client: ApiClient,
        *,
        mailbox_ids: list[str] | None = None,
        event_types: list[str] | None = None,
        last_event_id: str | None = None,
        max_backoff: float = 30.0,
    ) -> None:
        self._session = _Session(
            api_client, mailbox_ids=mailbox_ids, event_types=event_types, last_event_id=last_event_id, max_backoff=max_backoff,
        )
        self._ws: AsyncConnection | None = None
        self._frames = self._run()

    @property
    def last_event_id(self) -> str | None:
        return self._session.last_event_id

    async def subscribe(self, *, mailbox_ids: list[str] | None = None, event_types: list[str] | None = None) -> None:
        """Replace the subscription whole; the server answers with ``subscribed`` or ``error``."""
        self._session.requested = _subscription(mailbox_ids, event_types)
        ws = self._ws
        if ws is not None:
            try:
                await ws.send(self._session.subscribe_message(resume=False))
            except ConnectionClosed:
                pass  # the reconnect sends it

    async def close(self) -> None:
        self._session.closed = True
        ws = self._ws
        if ws is not None:
            await ws.close()

    def __aiter__(self) -> AsyncMailboxEventSocket:
        return self

    async def __anext__(self) -> MailboxSocketFrame:
        return await self._frames.__anext__()

    async def __aenter__(self) -> AsyncMailboxEventSocket:
        return self

    async def __aexit__(self, *_: object) -> None:
        await self.close()
        await self._frames.aclose()

    async def _run(self) -> AsyncGenerator[MailboxSocketFrame, None]:
        session = self._session
        while not session.closed:
            try:
                async with async_connect(session.url, additional_headers=session.headers(), ssl=session.ssl) as ws:
                    self._ws = ws
                    if session.closed:  # close() ran during the handshake
                        return
                    try:
                        await ws.send(session.connected())
                        while True:
                            frame = session.frame(await ws.recv())
                            if session.resend:
                                session.resend = False
                                await ws.send(session.subscribe_message(resume=True))
                            if frame is not None:
                                yield frame
                    except ConnectionClosed as exc:
                        delay = session.delay_after_close(exc)
                    finally:
                        self._ws = None
            except InvalidStatus as exc:
                delay = session.delay_after_refusal(exc)
            except (OSError, InvalidHandshake, TimeoutError, asyncio.TimeoutError):  # asyncio's differs on 3.10
                delay = session.backoff()
            if not session.closed:
                await _async_sleep(delay)
