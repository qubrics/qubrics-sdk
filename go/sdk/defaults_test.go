package sdk_test

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"

	"qubrics.com/go/v5/mailbox"
	"qubrics.com/go/v5/management"
	"qubrics.com/go/v5/sending"
)

func TestClientsDefaultToQubricsOrigins(t *testing.T) {
	t.Setenv("QUBRICS_BASE_URL", "")
	t.Setenv("SENDMUX_BASE_URL", "")
	for _, surface := range []struct {
		name string
		path string
		call func(*http.Client, string) error
	}{
		{"sending", "/me", func(httpClient *http.Client, baseURL string) error {
			var legacy sending.SendmuxOption = sending.WithHTTPClient(httpClient) //nolint:staticcheck // Exercise the deprecated alias.
			options := []sending.QubricsOption{legacy, sending.WithBaseURL(baseURL)}
			client, err := sending.NewWithAccessToken("fixture-token", options...)
			if err != nil {
				return err
			}
			_, err = client.SendingGetConnection(context.Background(), sending.SendingGetConnectionParams{})
			return err
		}},
		{"mailbox", "/mailbox/connection", func(httpClient *http.Client, baseURL string) error {
			var legacy mailbox.SendmuxOption = mailbox.WithHTTPClient(httpClient) //nolint:staticcheck // Exercise the deprecated alias.
			options := []mailbox.QubricsOption{legacy, mailbox.WithBaseURL(baseURL)}
			client, err := mailbox.NewWithAccessToken("fixture-token", options...)
			if err != nil {
				return err
			}
			_, err = client.MailboxGetConnection(context.Background(), mailbox.MailboxGetConnectionParams{})
			return err
		}},
		{"management", "/me", func(httpClient *http.Client, baseURL string) error {
			var legacy management.SendmuxOption = management.WithHTTPClient(httpClient) //nolint:staticcheck // Exercise the deprecated alias.
			options := []management.QubricsOption{legacy, management.WithBaseURL(baseURL)}
			client, err := management.NewWithAccessToken("fixture-token", options...)
			if err != nil {
				return err
			}
			_, err = client.ManagementGetConnection(context.Background(), management.ManagementGetConnectionParams{})
			return err
		}},
	} {
		t.Run(surface.name, func(t *testing.T) {
			defaultBaseURL := "https://api.qubrics.com/v1"
			if surface.name == "sending" {
				defaultBaseURL = "https://smtp.qubrics.com/api/v1"
			}
			for baseURL, expected := range map[string]string{
				"":                               defaultBaseURL + surface.path,
				"https://app.qubrics.com/api/v1": "https://app.qubrics.com/api/v1" + surface.path,
			} {
				var requested string
				httpClient := &http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
					requested = request.URL.String()
					return &http.Response{StatusCode: http.StatusUnauthorized, Header: make(http.Header), Body: io.NopCloser(strings.NewReader("{}"))}, nil
				})}
				_ = surface.call(httpClient, baseURL)
				if requested != expected {
					t.Fatalf("request URL = %q, expected %q", requested, expected)
				}
			}
		})
	}
}

type roundTripFunc func(*http.Request) (*http.Response, error)

func (f roundTripFunc) RoundTrip(request *http.Request) (*http.Response, error) {
	return f(request)
}
