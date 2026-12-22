// Hand-written; scripts/generate-go.mjs does not write or remove this file.

package mailbox

import (
	"context"
	"crypto/tls"
	"encoding/json"
	"errors"
	"fmt"
	"math/rand/v2"
	"net/http"
	"net/url"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"

	"qubrics.com/go/v5/core"
)

// EventTypeSyncRequired marks an Event that carries no data: the stream
// could not replay what was missed, so call the mailbox changes endpoint.
const EventTypeSyncRequired = "sync_required"

// Close codes the events socket documents.
const (
	eventStreamCloseRestart    websocket.StatusCode = 1012
	eventStreamCloseRevoked    websocket.StatusCode = 4001
	eventStreamCloseSlowClient websocket.StatusCode = 4008
)

// Error codes after which a retry cannot succeed with the same credential and subscription.
var (
	// ErrEventStreamUnauthorized means the socket refused the credential (401 or 403).
	ErrEventStreamUnauthorized = errors.New("qubrics: event stream refused the credential")
	// ErrEventStreamRevoked means the server closed the socket because the
	// credential expired, was revoked or lost the mailbox. Do not reconnect with it.
	ErrEventStreamRevoked = errors.New("qubrics: event stream credential expired or revoked")
)

// fatalStreamError stops the stream instead of reconnecting.
type fatalStreamError struct{ error }

func (e fatalStreamError) Unwrap() error { return e.error }

// Overridden in tests.
var (
	eventStreamBackoffBase = 500 * time.Millisecond
	eventStreamBackoffMax  = 30 * time.Second
	// The server pings every 30 seconds; the client pings on the same beat.
	eventStreamPingInterval = 30 * time.Second
)

// EventStreamError is an error frame the server sent in answer to a subscribe.
type EventStreamError struct {
	Code    string
	Message string
}

func (e *EventStreamError) Error() string {
	return fmt.Sprintf("qubrics: event stream %s: %s", e.Code, e.Message)
}

// EventStreamConfig configures OpenEventStream and StreamEvents.
type EventStreamConfig struct {
	// APIKey is an smx_mbx_, smx_int_ or smx_agent_ credential. When it and
	// TokenProvider are empty, QUBRICS_API_KEY is used.
	APIKey string
	// TokenProvider returns an OAuth access token; it runs before every connect.
	TokenProvider func(context.Context) (string, error)
	// BaseURL overrides the API base URL (default DefaultBaseURL or QUBRICS_BASE_URL).
	// On DefaultBaseURL, events come from https://app.qubrics.com/api/v1.
	BaseURL string
	// HTTPClient performs the WebSocket handshake. Its transport must support
	// HTTP/1.1 upgrades. Defaults to http.DefaultClient.
	HTTPClient *http.Client
	// MailboxIDs to follow; empty follows every mailbox the credential can read.
	MailboxIDs []string
	// EventTypes to receive; empty receives every type.
	EventTypes []string
	// LastEventID resumes after an event seen on an earlier connection.
	LastEventID string
}

// Event is one frame delivered by the stream. EventType is
// EventTypeSyncRequired, with no ID or Data, when a resume was not possible.
type Event struct {
	ID        string
	EventType string
	Data      EventData
	// Raw is the undecoded data object. Data is zero when Raw does not fit
	// it, as for event types newer than this client; read Raw then.
	Raw json.RawMessage
}

// EventData is the data of a mailbox event, the same as the SSE stream and webhooks carry.
type EventData struct {
	EventType     string        `json:"event_type"`
	TeamPublicID  string        `json:"team_public_id"`
	MailboxID     string        `json:"mailbox_id"`
	MessageID     NilString     `json:"message_id"`
	MessageIDKind NilString     `json:"message_id_kind"`
	Sender        NilString     `json:"sender"`
	Recipients    []string      `json:"recipients"`
	IsSpam        *bool         `json:"is_spam"`
	Message       *EventMessage `json:"message"`
	OccurredAt    string        `json:"occurred_at"`
}

// EventMessage is the message an incoming-mail event carries, with a body snapshot.
type EventMessage struct {
	ID               string              `json:"id"`
	ThreadID         NilString           `json:"thread_id"`
	FolderIDs        []string            `json:"folder_ids"`
	Subject          NilString           `json:"subject"`
	Preview          NilString           `json:"preview"`
	From             NilMailboxAddress   `json:"from"`
	To               []MailboxAddress    `json:"to"`
	Cc               []MailboxAddress    `json:"cc"`
	Bcc              []MailboxAddress    `json:"bcc"`
	ReceivedAt       NilString           `json:"received_at"`
	SentAt           NilString           `json:"sent_at"`
	SizeBytes        NilInt              `json:"size_bytes"`
	HasAttachments   bool                `json:"has_attachments"`
	Attachments      []MailboxAttachment `json:"attachments"`
	Keywords         []string            `json:"keywords"`
	Flags            MailboxMessageFlags `json:"flags"`
	RFC5322MessageID NilString           `json:"rfc5322_message_id"`
	Body             EventMessageBody    `json:"body"`
}

// EventMessageBody is the body snapshot, capped at MaxBytes.
type EventMessageBody struct {
	Text        NilString `json:"text"`
	HTML        NilString `json:"html"`
	IsTruncated bool      `json:"is_truncated"`
	MaxBytes    int       `json:"max_bytes"`
}

type subscribeFrame struct {
	Type        string   `json:"type"`
	MailboxIDs  []string `json:"mailbox_ids,omitempty"`
	EventTypes  []string `json:"event_types,omitempty"`
	LastEventID string   `json:"last_event_id,omitempty"`
}

type serverFrame struct {
	Type      string          `json:"type"`
	ID        string          `json:"id"`
	EventType string          `json:"event_type"`
	Data      json.RawMessage `json:"data"`
	Code      string          `json:"code"`
	Message   string          `json:"message"`
}

// EventStream is a live mailbox events socket that reconnects by itself.
type EventStream struct {
	cfg     EventStreamConfig
	url     string
	events  chan Event
	cancel  context.CancelFunc
	done    chan struct{}
	subLock sync.Mutex // one Subscribe at a time

	mu           sync.Mutex
	conn         *websocket.Conn
	mailboxIDs   []string
	eventTypes   []string
	lastEventID  string
	ack          chan serverFrame
	pendingIDs   []string
	pendingTypes []string
	err          error
	closed       bool
}

// OpenEventStream connects, subscribes and returns once the server confirms
// the subscription. The stream then reconnects with jittered backoff and
// resumes from the last event id until ctx ends, Close is called, or the
// credential is refused. ctx bounds the whole stream.
func OpenEventStream(ctx context.Context, cfg EventStreamConfig) (*EventStream, error) {
	endpoint, err := eventStreamURL(cfg.BaseURL)
	if err != nil {
		return nil, err
	}
	if cfg.TokenProvider == nil {
		if cfg.APIKey == "" {
			cfg.APIKey = environmentValue("API_KEY", "")
		}
		if err := core.ValidateAPIKey(cfg.APIKey, core.KeySurfaceMailbox); err != nil {
			return nil, err
		}
	}
	if cfg.HTTPClient == nil {
		cfg.HTTPClient = http.DefaultClient
	}
	ctx, cancel := context.WithCancel(ctx)
	s := &EventStream{
		cfg: cfg, url: endpoint, events: make(chan Event), cancel: cancel, done: make(chan struct{}),
		mailboxIDs: slices.Clone(cfg.MailboxIDs), eventTypes: slices.Clone(cfg.EventTypes), lastEventID: cfg.LastEventID,
	}
	ready := make(chan error, 1)
	go s.run(ctx, ready)
	select {
	case err := <-ready:
		if err != nil {
			cancel()
			<-s.done
			return nil, err
		}
		return s, nil
	case <-s.done:
		return nil, s.Err()
	}
}

// StreamEvents opens a stream and calls handle for each event until ctx
// ends, handle returns an error, or the stream stops. It returns that error.
func StreamEvents(ctx context.Context, cfg EventStreamConfig, handle func(Event) error) error {
	stream, err := OpenEventStream(ctx, cfg)
	if err != nil {
		return err
	}
	defer func() { _ = stream.Close() }()
	for event := range stream.Events() {
		if err := handle(event); err != nil {
			return err
		}
	}
	return stream.Err()
}

// Events delivers events in order. It closes when the stream stops; read Err then.
// The socket is not read while an event waits here.
func (s *EventStream) Events() <-chan Event { return s.events }

// Err returns why the stream stopped: nil after Close, the context error,
// ErrEventStreamRevoked, ErrEventStreamUnauthorized or an *EventStreamError.
func (s *EventStream) Err() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.err
}

// Close stops the stream and closes the socket normally.
func (s *EventStream) Close() error {
	s.mu.Lock()
	s.closed = true
	conn := s.conn
	s.mu.Unlock()
	if conn != nil {
		_ = conn.Close(websocket.StatusNormalClosure, "")
	}
	s.cancel()
	<-s.done
	return nil
}

// Subscribe replaces the subscription whole. On an error frame the earlier
// subscription stays in force and the *EventStreamError is returned.
func (s *EventStream) Subscribe(ctx context.Context, mailboxIDs, eventTypes []string) error {
	s.subLock.Lock()
	defer s.subLock.Unlock()
	mailboxIDs, eventTypes = slices.Clone(mailboxIDs), slices.Clone(eventTypes)
	ack := make(chan serverFrame, 1)
	s.mu.Lock()
	conn := s.conn
	if conn != nil {
		s.ack, s.pendingIDs, s.pendingTypes = ack, mailboxIDs, eventTypes
	}
	s.mu.Unlock()
	if conn == nil {
		return errors.New("qubrics: event stream is reconnecting; retry Subscribe")
	}
	defer func() {
		s.mu.Lock()
		s.ack = nil
		s.mu.Unlock()
	}()
	if err := wsjson.Write(ctx, conn, subscribeFrame{Type: "subscribe", MailboxIDs: mailboxIDs, EventTypes: eventTypes}); err != nil {
		return err
	}
	select {
	case frame := <-ack:
		if frame.Type == "error" {
			return &EventStreamError{Code: frame.Code, Message: frame.Message}
		}
		if frame.Type != "subscribed" {
			return errors.New("qubrics: event stream reconnected before Subscribe was answered; retry Subscribe")
		}
		return nil
	case <-ctx.Done():
		return ctx.Err()
	case <-s.done:
		return errors.New("qubrics: event stream stopped")
	}
}

func (s *EventStream) subscription() ([]string, []string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.mailboxIDs, s.eventTypes
}

func (s *EventStream) run(ctx context.Context, ready chan<- error) {
	defer close(s.done)
	defer close(s.events)
	skippedBackoff := false
	for attempt := 0; ; attempt++ {
		started := time.Now()
		subscribed, err := s.connect(ctx, ready)
		s.mu.Lock()
		closed := s.closed
		s.mu.Unlock()
		if closed {
			return
		}
		if subscribed {
			ready = nil
			// Only a session that held reset the backoff, so a server that
			// accepts and drops at once is still backed off.
			if time.Since(started) >= eventStreamBackoffMax {
				attempt, skippedBackoff = 0, false
			}
		}
		retry, immediate := classifyStreamError(ctx, err)
		if !retry {
			if ctx.Err() != nil {
				err = ctx.Err()
			}
			s.mu.Lock()
			s.err = err
			s.mu.Unlock()
			if ready != nil {
				ready <- err
			}
			return
		}
		// One instant reconnect per restart; a repeat restart backs off.
		if immediate && !skippedBackoff {
			skippedBackoff = true
			attempt--
			continue
		}
		// Full jitter: a random wait up to the capped exponential step.
		step := min(eventStreamBackoffMax, eventStreamBackoffBase<<min(attempt, 16))
		select {
		case <-time.After(rand.N(step) + 1):
		case <-ctx.Done():
		}
	}
}

// connect runs one socket until it ends; subscribed reports whether the server confirmed a subscribe.
func (s *EventStream) connect(ctx context.Context, ready chan<- error) (subscribed bool, err error) {
	header := http.Header{}
	token := s.cfg.APIKey
	if s.cfg.TokenProvider != nil {
		if token, err = s.cfg.TokenProvider(ctx); err != nil {
			if ready != nil {
				// Fail open fast; after that a refresh blip is retried.
				return false, fatalStreamError{err}
			}
			return false, err
		}
		if err = core.ValidateAccessToken(token); err != nil {
			return false, fatalStreamError{err}
		}
	}
	header.Set("Authorization", "Bearer "+token)
	conn, resp, err := websocket.Dial(ctx, s.url, &websocket.DialOptions{HTTPClient: s.cfg.HTTPClient, HTTPHeader: header})
	if err != nil {
		var certErr *tls.CertificateVerificationError
		switch {
		case resp != nil && (resp.StatusCode == http.StatusUnauthorized || resp.StatusCode == http.StatusForbidden):
			return false, fmt.Errorf("%w (HTTP %d)", ErrEventStreamUnauthorized, resp.StatusCode)
		case resp != nil && resp.StatusCode >= 400 && resp.StatusCode < 500 &&
			resp.StatusCode != http.StatusTooManyRequests && resp.StatusCode != http.StatusRequestTimeout:
			return false, fatalStreamError{err}
		case errors.As(err, &certErr):
			return false, fatalStreamError{err}
		}
		return false, err
	}
	defer func() { _ = conn.CloseNow() }()
	// Event frames carry a body snapshot of up to 16 KiB before JSON escaping.
	conn.SetReadLimit(1 << 20)

	s.mu.Lock()
	sub := subscribeFrame{Type: "subscribe", MailboxIDs: s.mailboxIDs, EventTypes: s.eventTypes, LastEventID: s.lastEventID}
	s.mu.Unlock()
	if err := wsjson.Write(ctx, conn, sub); err != nil {
		return false, err
	}
	defer s.detach()
	pingCtx, stopPing := context.WithCancel(ctx)
	defer stopPing()
	go keepAlive(pingCtx, conn)

	for {
		var frame serverFrame
		if err := wsjson.Read(ctx, conn, &frame); err != nil {
			if websocket.CloseStatus(err) == eventStreamCloseRevoked {
				return subscribed, fmt.Errorf("%w: %w", ErrEventStreamRevoked, err)
			}
			return subscribed, err
		}
		switch frame.Type {
		case "subscribed", "error":
			if subscribed {
				s.answer(frame)
				continue
			}
			if frame.Type == "error" {
				return false, &EventStreamError{Code: frame.Code, Message: frame.Message}
			}
			subscribed = true
			s.mu.Lock()
			s.conn = conn
			s.mu.Unlock()
			if ready != nil {
				ready <- nil
			}
		case "event":
			event := Event{ID: frame.ID, EventType: frame.EventType, Raw: frame.Data}
			if err := json.Unmarshal(frame.Data, &event.Data); err != nil {
				// Data newer than this client: deliver Raw rather than stall on replay.
				event.Data = EventData{}
			}
			if !s.deliver(ctx, event) {
				return subscribed, ctx.Err()
			}
			s.mu.Lock()
			s.lastEventID = frame.ID
			s.mu.Unlock()
		case EventTypeSyncRequired:
			// The server cannot resume from the old id; the caller resyncs.
			s.mu.Lock()
			s.lastEventID = ""
			s.mu.Unlock()
			if !s.deliver(ctx, Event{EventType: EventTypeSyncRequired}) {
				return subscribed, ctx.Err()
			}
		}
	}
}

// keepAlive pings the server so a socket that died without a close frame is
// noticed. The pong is read by connect, so an event the caller has not taken
// within the ping interval also ends the socket; the stream then resumes.
func keepAlive(ctx context.Context, conn *websocket.Conn) {
	ticker := time.NewTicker(eventStreamPingInterval)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			pingCtx, cancel := context.WithTimeout(ctx, eventStreamPingInterval)
			err := conn.Ping(pingCtx)
			cancel()
			if err != nil {
				if ctx.Err() == nil {
					_ = conn.CloseNow()
				}
				return
			}
		}
	}
}

func (s *EventStream) deliver(ctx context.Context, event Event) bool {
	select {
	case s.events <- event:
		return true
	case <-ctx.Done():
		return false
	}
}

func (s *EventStream) answer(frame serverFrame) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.ack != nil {
		// Commit before the reader moves on, so a reconnect resubscribes the new lists.
		if frame.Type == "subscribed" {
			s.mailboxIDs, s.eventTypes = s.pendingIDs, s.pendingTypes
		}
		s.ack <- frame
		s.ack = nil
	}
}

// detach drops the connection and fails a Subscribe still waiting on it.
func (s *EventStream) detach() {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.conn = nil
	if s.ack != nil {
		s.ack <- serverFrame{Type: "reconnecting"}
		s.ack = nil
	}
}

// classifyStreamError reports whether to reconnect, and whether to skip the backoff.
func classifyStreamError(ctx context.Context, err error) (retry, immediate bool) {
	if ctx.Err() != nil {
		return false, false
	}
	var streamErr *EventStreamError
	var fatal fatalStreamError
	switch {
	case errors.As(err, &fatal):
		return false, false
	case errors.As(err, &streamErr):
		return streamErr.Code == "service_unavailable", false
	case errors.Is(err, ErrEventStreamUnauthorized):
		return false, false
	}
	switch websocket.CloseStatus(err) {
	case eventStreamCloseRestart:
		return true, true
	case eventStreamCloseRevoked:
		return false, false
	case websocket.StatusProtocolError, websocket.StatusMessageTooBig:
		return false, false
	}
	return true, false
}

// eventsBaseURL serves mailbox events, because api.qubrics.com does not.
const eventsBaseURL = "https://app.qubrics.com/api/v1"

// eventsURL sends the event stream to the events host. Any base URL other than the default is kept.
func (c *Client) eventsURL(ctx context.Context) *url.URL {
	u := c.requestURL(ctx)
	if strings.TrimRight(u.String(), "/") != DefaultBaseURL {
		return u
	}
	return &url.URL{Scheme: "https", Host: "app.qubrics.com", Path: "/api/v1"}
}

func eventStreamURL(baseURL string) (string, error) {
	if baseURL == "" {
		baseURL = environmentValue("BASE_URL", DefaultBaseURL)
	}
	if strings.TrimRight(baseURL, "/") == DefaultBaseURL {
		baseURL = eventsBaseURL
	}
	u, err := url.Parse(baseURL)
	if err != nil {
		return "", fmt.Errorf("qubrics: invalid base URL: %w", err)
	}
	switch u.Scheme {
	case "https", "http", "wss", "ws":
	default:
		return "", fmt.Errorf("qubrics: base URL scheme must be https, http, wss or ws, got %q", u.Scheme)
	}
	if u.Host == "" {
		return "", errors.New("qubrics: base URL has no host")
	}
	u.Path = strings.TrimSuffix(u.Path, "/") + "/mailbox/events"
	u.RawQuery, u.Fragment = "", ""
	return u.String(), nil
}
