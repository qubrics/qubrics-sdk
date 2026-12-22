package mailbox_test

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"

	"qubrics.com/go/v5/mailbox"
)

type eventsRoundTrip func(*http.Request) (*http.Response, error)

func (f eventsRoundTrip) RoundTrip(request *http.Request) (*http.Response, error) { return f(request) }

func TestMailboxEventsLeaveTheDefaultHost(t *testing.T) {
	t.Setenv("QUBRICS_BASE_URL", "")
	t.Setenv("SENDMUX_BASE_URL", "")
	for baseURL, origin := range map[string]string{
		"":                                   "https://app.qubrics.com/api/v1",
		"https://api.qubrics.com/v1/":        "https://app.qubrics.com/api/v1",
		"https://custom.fixture.test/api/v1": "https://custom.fixture.test/api/v1",
	} {
		var requested, host string
		httpClient := &http.Client{Transport: eventsRoundTrip(func(request *http.Request) (*http.Response, error) {
			requested, host = request.URL.String(), request.Host
			return &http.Response{StatusCode: http.StatusUnauthorized, Header: make(http.Header), Body: io.NopCloser(strings.NewReader("{}")), Request: request}, nil
		})}
		expected := origin + "/mailbox/events"

		_, _ = mailbox.OpenEventStream(context.Background(), mailbox.EventStreamConfig{APIKey: "smx_mbx_test", BaseURL: baseURL, HTTPClient: httpClient})
		if requested != expected || !strings.Contains(origin, "//"+host+"/") {
			t.Errorf("base URL %q: socket went to %q (host %q), expected %q", baseURL, requested, host, expected)
		}

		requested, host = "", ""
		client, err := mailbox.New("smx_mbx_test", mailbox.WithHTTPClient(httpClient), mailbox.WithBaseURL(baseURL))
		if err != nil {
			t.Fatal(err)
		}
		_, _ = client.MailboxStreamEvents(context.Background(), mailbox.MailboxStreamEventsParams{})
		if requested != expected || !strings.Contains(origin, "//"+host+"/") {
			t.Errorf("base URL %q: stream went to %q (host %q), expected %q", baseURL, requested, host, expected)
		}
	}
}
