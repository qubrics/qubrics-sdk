package mailbox

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const testMailboxKey = "smx_mbx_test_key_0123456789abcdef"

type fakeSession struct {
	t    *testing.T
	conn *websocket.Conn
	n    int
	auth string
}

func (s *fakeSession) read() map[string]any {
	s.t.Helper()
	var frame map[string]any
	if err := wsjson.Read(context.Background(), s.conn, &frame); err != nil {
		s.t.Errorf("fake server read: %v", err)
	}
	return frame
}

func (s *fakeSession) send(frame any) {
	if err := wsjson.Write(context.Background(), s.conn, frame); err != nil {
		s.t.Errorf("fake server write: %v", err)
	}
}

func (s *fakeSession) subscribed() {
	s.send(map[string]any{"type": "subscribed", "all_mailboxes": true, "event_types": []string{"message.received"}})
}

func (s *fakeSession) event(id string) {
	s.send(map[string]any{"type": "event", "id": id, "event_type": "message.received", "data": eventData(id)})
}

func eventData(id string) map[string]any {
	return map[string]any{
		"event_type": "message.received", "team_public_id": "team_1", "mailbox_id": "mbx_1",
		"message_id": "<" + id + "@example.com>", "message_id_kind": "rfc5322", "sender": "a@example.com",
		"recipients": []string{"b@example.com"}, "is_spam": false, "occurred_at": "2026-12-20T00:00:00Z",
		"message": map[string]any{
			"id": "msg_" + id, "thread_id": nil, "folder_ids": []string{"inbox"}, "subject": "Hello",
			"preview": "Hi", "from": map[string]any{"email": "a@example.com", "name": nil},
			"to": []any{map[string]any{"email": "b@example.com", "name": "B"}}, "cc": []any{}, "bcc": []any{},
			"received_at": "2026-12-20T00:00:00Z", "sent_at": nil, "size_bytes": 12, "has_attachments": false,
			"attachments": []any{}, "keywords": []string{}, "rfc5322_message_id": "<" + id + "@example.com>",
			"flags": map[string]any{"seen": false, "flagged": false, "draft": false, "answered": false},
			"body":  map[string]any{"text": "Hi", "html": nil, "is_truncated": false, "max_bytes": 16384},
		},
	}
}

// fakeServer runs script once per accepted connection; n counts from 0.
func fakeServer(t *testing.T, script func(s *fakeSession)) (string, *atomic.Int32) {
	t.Helper()
	var count atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/v1/mailbox/events" {
			http.NotFound(w, r)
			return
		}
		conn, err := websocket.Accept(w, r, nil)
		if err != nil {
			t.Errorf("accept: %v", err)
			return
		}
		defer func() { _ = conn.CloseNow() }()
		n := int(count.Add(1)) - 1
		script(&fakeSession{t: t, conn: conn, n: n, auth: r.Header.Get("Authorization")})
		// Hold the socket open until the client goes away.
		_, _, _ = conn.Read(context.Background())
	}))
	t.Cleanup(server.Close)
	return server.URL + "/api/v1", &count
}

func fastBackoff(t *testing.T) {
	t.Helper()
	base, ceiling := eventStreamBackoffBase, eventStreamBackoffMax
	eventStreamBackoffBase, eventStreamBackoffMax = time.Millisecond, 5*time.Millisecond
	t.Cleanup(func() { eventStreamBackoffBase, eventStreamBackoffMax = base, ceiling })
}

func nextEvent(t *testing.T, stream *EventStream) Event {
	t.Helper()
	select {
	case event, ok := <-stream.Events():
		if !ok {
			t.Fatalf("events closed: %v", stream.Err())
		}
		return event
	case <-time.After(5 * time.Second):
		t.Fatal("timed out waiting for an event")
	}
	return Event{}
}

func TestEventStreamSubscribesAndDeliversTypedEvents(t *testing.T) {
	subscribes := make(chan map[string]any, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		if s.auth != "Bearer "+testMailboxKey {
			t.Errorf("Authorization = %q", s.auth)
		}
		subscribes <- s.read()
		s.subscribed()
		s.event("evt_1")
	})

	stream, err := OpenEventStream(context.Background(), EventStreamConfig{
		APIKey: testMailboxKey, BaseURL: baseURL,
		MailboxIDs: []string{"mbx_1"}, EventTypes: []string{"message.received"},
	})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()

	got := <-subscribes
	if got["type"] != "subscribe" || len(got["mailbox_ids"].([]any)) != 1 || got["event_types"].([]any)[0] != "message.received" {
		t.Fatalf("subscribe frame = %v", got)
	}
	if _, ok := got["last_event_id"]; ok {
		t.Fatalf("first subscribe carries last_event_id: %v", got)
	}

	event := nextEvent(t, stream)
	if event.ID != "evt_1" || event.EventType != "message.received" || event.Data.MailboxID != "mbx_1" {
		t.Fatalf("event = %+v", event)
	}
	if event.Data.Message == nil || event.Data.Message.ID != "msg_evt_1" || event.Data.Message.Body.MaxBytes != 16384 {
		t.Fatalf("typed message = %+v", event.Data.Message)
	}
	if event.Data.Message.From.Value.Email != "a@example.com" {
		t.Fatalf("from = %+v", event.Data.Message.From)
	}
}

func TestEventStreamSubscribeAllOmitsMailboxIDs(t *testing.T) {
	subscribes := make(chan map[string]any, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		subscribes <- s.read()
		s.subscribed()
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	got := <-subscribes
	if _, ok := got["mailbox_ids"]; ok {
		t.Fatalf("subscribe all carries mailbox_ids: %v", got)
	}
	if _, ok := got["event_types"]; ok {
		t.Fatalf("subscribe without types carries event_types: %v", got)
	}
}

func TestEventStreamReplaceSubscription(t *testing.T) {
	replaced := make(chan map[string]any, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		replaced <- s.read()
		s.send(map[string]any{"type": "subscribed", "mailbox_ids": []string{"mbx_2"}, "event_types": []string{"message.received.spam"}})
		got := s.read()
		if got["mailbox_ids"].([]any)[0] != "mbx_3" {
			t.Errorf("second replace = %v", got)
		}
		s.send(map[string]any{"type": "error", "code": "mailbox_not_readable", "message": "The credential cannot read mbx_3."})
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()

	if err := stream.Subscribe(context.Background(), []string{"mbx_2"}, []string{"message.received.spam"}); err != nil {
		t.Fatal(err)
	}
	if got := <-replaced; got["mailbox_ids"].([]any)[0] != "mbx_2" || got["event_types"].([]any)[0] != "message.received.spam" {
		t.Fatalf("replace frame = %v", got)
	}

	err = stream.Subscribe(context.Background(), []string{"mbx_3"}, nil)
	var socketErr *EventStreamError
	if !errors.As(err, &socketErr) || socketErr.Code != "mailbox_not_readable" {
		t.Fatalf("Subscribe error = %v", err)
	}
	if ids, types := stream.subscription(); ids[0] != "mbx_2" || types[0] != "message.received.spam" {
		t.Fatalf("rejected replace changed the kept subscription: %v %v", ids, types)
	}
}

func TestEventStreamInitialSubscribeErrorFailsOpen(t *testing.T) {
	baseURL, count := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.send(map[string]any{"type": "error", "code": "too_many_mailboxes", "message": "At most 100 mailbox ids."})
	})
	_, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	var socketErr *EventStreamError
	if !errors.As(err, &socketErr) || socketErr.Code != "too_many_mailboxes" {
		t.Fatalf("Open error = %v", err)
	}
	if count.Load() != 1 {
		t.Fatalf("connections = %d, want 1", count.Load())
	}
}

func TestEventStreamRetriesServiceUnavailable(t *testing.T) {
	fastBackoff(t)
	baseURL, count := fakeServer(t, func(s *fakeSession) {
		s.read()
		if s.n == 0 {
			s.send(map[string]any{"type": "error", "code": "service_unavailable", "message": "Retry shortly."})
			return
		}
		s.subscribed()
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	if count.Load() != 2 {
		t.Fatalf("connections = %d, want 2", count.Load())
	}
}

func TestEventStreamRefusedCredentialFailsOpen(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("WWW-Authenticate", "Bearer")
		w.WriteHeader(http.StatusUnauthorized)
	}))
	defer server.Close()
	_, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: server.URL + "/api/v1"})
	if !errors.Is(err, ErrEventStreamUnauthorized) {
		t.Fatalf("Open error = %v", err)
	}
}

func TestEventStreamResumesWithLastEventID(t *testing.T) {
	for name, close := range map[string]websocket.StatusCode{
		"restart":     eventStreamCloseRestart,
		"slow client": eventStreamCloseSlowClient,
		"dropped":     websocket.StatusAbnormalClosure,
	} {
		t.Run(name, func(t *testing.T) {
			fastBackoff(t)
			resumes := make(chan map[string]any, 1)
			baseURL, _ := fakeServer(t, func(s *fakeSession) {
				got := s.read()
				s.subscribed()
				if s.n == 0 {
					s.event("evt_1")
					s.event("evt_2")
					if close == websocket.StatusAbnormalClosure {
						_ = s.conn.CloseNow()
					} else {
						_ = s.conn.Close(close, "")
					}
					return
				}
				resumes <- got
				s.event("evt_3")
			})
			stream, err := OpenEventStream(context.Background(), EventStreamConfig{
				APIKey: testMailboxKey, BaseURL: baseURL, MailboxIDs: []string{"mbx_1"},
			})
			if err != nil {
				t.Fatal(err)
			}
			defer func() { _ = stream.Close() }()

			for _, want := range []string{"evt_1", "evt_2", "evt_3"} {
				if got := nextEvent(t, stream).ID; got != want {
					t.Fatalf("event = %s, want %s", got, want)
				}
			}
			got := <-resumes
			if got["last_event_id"] != "evt_2" || got["mailbox_ids"].([]any)[0] != "mbx_1" {
				t.Fatalf("resume subscribe = %v", got)
			}
		})
	}
}

func TestEventStreamRestartReconnectsAtOnce(t *testing.T) {
	base, ceiling := eventStreamBackoffBase, eventStreamBackoffMax
	eventStreamBackoffBase, eventStreamBackoffMax = time.Minute, time.Minute
	t.Cleanup(func() { eventStreamBackoffBase, eventStreamBackoffMax = base, ceiling })

	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		if s.n == 0 {
			_ = s.conn.Close(eventStreamCloseRestart, "service restarting")
			return
		}
		s.event("evt_after_restart")
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	if got := nextEvent(t, stream).ID; got != "evt_after_restart" {
		t.Fatalf("event = %s", got)
	}
}

func TestEventStreamStopsOnRevokedCredential(t *testing.T) {
	fastBackoff(t)
	baseURL, count := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		_ = s.conn.Close(eventStreamCloseRevoked, "credential expired or revoked")
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	select {
	case _, ok := <-stream.Events():
		if ok {
			t.Fatal("unexpected event")
		}
	case <-time.After(5 * time.Second):
		t.Fatal("stream did not stop")
	}
	if !errors.Is(stream.Err(), ErrEventStreamRevoked) {
		t.Fatalf("Err = %v", stream.Err())
	}
	time.Sleep(20 * time.Millisecond)
	if count.Load() != 1 {
		t.Fatalf("connections = %d, want 1", count.Load())
	}
}

func TestEventStreamSurfacesSyncRequired(t *testing.T) {
	fastBackoff(t)
	resumes := make(chan map[string]any, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		got := s.read()
		s.subscribed()
		if s.n == 0 {
			s.event("evt_1")
			s.send(map[string]any{"type": "sync_required"})
			_ = s.conn.Close(eventStreamCloseRestart, "")
			return
		}
		resumes <- got
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	nextEvent(t, stream)
	if got := nextEvent(t, stream); got.EventType != EventTypeSyncRequired || got.ID != "" {
		t.Fatalf("event = %+v", got)
	}
	if got := <-resumes; got["last_event_id"] != nil {
		t.Fatalf("resume after sync_required carries last_event_id: %v", got)
	}
}

func TestEventStreamContextCancellationCloses(t *testing.T) {
	closed := make(chan websocket.StatusCode, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		_, _, err := s.conn.Read(context.Background())
		closed <- websocket.CloseStatus(err)
	})
	ctx, cancel := context.WithCancel(context.Background())
	stream, err := OpenEventStream(ctx, EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	cancel()
	if _, ok := <-stream.Events(); ok {
		t.Fatal("unexpected event")
	}
	if !errors.Is(stream.Err(), context.Canceled) {
		t.Fatalf("Err = %v", stream.Err())
	}
	select {
	case <-closed:
	case <-time.After(5 * time.Second):
		t.Fatal("server never saw the socket close")
	}
}

func TestEventStreamCloseStopsCleanly(t *testing.T) {
	closed := make(chan websocket.StatusCode, 1)
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		_, _, err := s.conn.Read(context.Background())
		closed <- websocket.CloseStatus(err)
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	if err := stream.Close(); err != nil {
		t.Fatal(err)
	}
	if code := <-closed; code != websocket.StatusNormalClosure {
		t.Fatalf("close code = %d", code)
	}
	if _, ok := <-stream.Events(); ok || stream.Err() != nil {
		t.Fatalf("after Close: ok=%v err=%v", ok, stream.Err())
	}
}

func TestStreamEventsCallback(t *testing.T) {
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		s.event("evt_1")
		s.event("evt_2")
	})
	stop := errors.New("stop")
	var seen []string
	err := StreamEvents(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL}, func(event Event) error {
		seen = append(seen, event.ID)
		if len(seen) == 2 {
			return stop
		}
		return nil
	})
	if !errors.Is(err, stop) || len(seen) != 2 {
		t.Fatalf("err=%v seen=%v", err, seen)
	}
}

func TestEventStreamRejectsBadConfig(t *testing.T) {
	for name, cfg := range map[string]EventStreamConfig{
		"sending key":   {APIKey: "smx_snd_test_key_0123456789abcdef", BaseURL: "https://example.com"},
		"bad scheme":    {APIKey: testMailboxKey, BaseURL: "ftp://example.com"},
		"no host":       {APIKey: testMailboxKey, BaseURL: "https:///api/v1"},
		"no credential": {BaseURL: "https://example.com"},
	} {
		t.Run(name, func(t *testing.T) {
			t.Setenv("QUBRICS_API_KEY", "")
			t.Setenv("SENDMUX_API_KEY", "")
			if _, err := OpenEventStream(context.Background(), cfg); err == nil {
				t.Fatal("want error")
			}
		})
	}
}

func TestEventDataDecodesNullMessage(t *testing.T) {
	var data EventData
	if err := json.Unmarshal([]byte(`{"event_type":"message.received","mailbox_id":"mbx_1","message":null,"recipients":[]}`), &data); err != nil {
		t.Fatal(err)
	}
	if data.Message != nil {
		t.Fatalf("message = %+v", data.Message)
	}
}

func TestEventStreamDeliversUndecodableDataAsRaw(t *testing.T) {
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		s.send(map[string]any{"type": "event", "id": "evt_new", "event_type": "mailbox.changed", "data": map[string]any{"mailbox_id": 7}})
		s.event("evt_2")
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	first := nextEvent(t, stream)
	if first.ID != "evt_new" || string(first.Raw) != `{"mailbox_id":7}` || first.Data.MailboxID != "" {
		t.Fatalf("event = %+v raw=%s", first, first.Raw)
	}
	if got := nextEvent(t, stream).ID; got != "evt_2" {
		t.Fatalf("stream stopped after undecodable data: %s", got)
	}
}

func TestEventStreamRepeatedRestartBacksOff(t *testing.T) {
	base, ceiling := eventStreamBackoffBase, eventStreamBackoffMax
	eventStreamBackoffBase, eventStreamBackoffMax = time.Minute, time.Minute
	t.Cleanup(func() { eventStreamBackoffBase, eventStreamBackoffMax = base, ceiling })

	baseURL, count := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		_ = s.conn.Close(eventStreamCloseRestart, "service restarting")
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	time.Sleep(200 * time.Millisecond)
	if got := count.Load(); got != 2 {
		t.Fatalf("connections = %d, want 2: one instant retry, then backoff", got)
	}
}

func TestEventStreamPermanentHandshakeFailureFailsOpen(t *testing.T) {
	_, count := fakeServer(t, func(*fakeSession) {})
	server := httptest.NewServer(http.NotFoundHandler())
	defer server.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_, err := OpenEventStream(ctx, EventStreamConfig{APIKey: testMailboxKey, BaseURL: server.URL})
	if err == nil || errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("Open error = %v, want the 404 at once", err)
	}
	if count.Load() != 0 {
		t.Fatal("unexpected connection")
	}
}

func TestEventStreamPingDetectsDeadSocket(t *testing.T) {
	fastBackoff(t)
	interval := eventStreamPingInterval
	eventStreamPingInterval = 20 * time.Millisecond
	t.Cleanup(func() { eventStreamPingInterval = interval })

	hang := make(chan struct{})
	t.Cleanup(func() { close(hang) })
	baseURL, _ := fakeServer(t, func(s *fakeSession) {
		s.read()
		s.subscribed()
		if s.n == 0 {
			<-hang // never reads again, so never answers a ping
			return
		}
		s.event("evt_after_ping")
	})
	stream, err := OpenEventStream(context.Background(), EventStreamConfig{APIKey: testMailboxKey, BaseURL: baseURL})
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = stream.Close() }()
	if got := nextEvent(t, stream).ID; got != "evt_after_ping" {
		t.Fatalf("event = %s", got)
	}
}
