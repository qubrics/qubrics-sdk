package sending_test

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"

	"qubrics.com/go/v5/sending"
)

type uploadRoundTrip func(*http.Request) (*http.Response, error)

func (f uploadRoundTrip) RoundTrip(request *http.Request) (*http.Response, error) { return f(request) }

func TestOnlyTheDelegatedUploadLeavesTheDefaultHost(t *testing.T) {
	t.Setenv("QUBRICS_BASE_URL", "")
	t.Setenv("SENDMUX_BASE_URL", "")
	for baseURL, origin := range map[string]string{
		"":                                   "https://smtp.qubrics.com/api/v1",
		"https://api.qubrics.com/v1/":        "https://smtp.qubrics.com/api/v1",
		"https://custom.fixture.test/api/v1": "https://custom.fixture.test/api/v1",
	} {
		var requested, host string
		httpClient := &http.Client{Transport: uploadRoundTrip(func(request *http.Request) (*http.Response, error) {
			requested, host = request.URL.String(), request.Host
			return &http.Response{StatusCode: http.StatusUnauthorized, Header: make(http.Header), Body: io.NopCloser(strings.NewReader("{}"))}, nil
		})}
		client, err := sending.New("smx_mbx_test", sending.WithHTTPClient(httpClient), sending.WithBaseURL(baseURL))
		if err != nil {
			t.Fatal(err)
		}
		_, _ = client.SendingCompleteAttachmentUpload(
			context.Background(),
			sending.SendingCompleteAttachmentUploadReq{Data: strings.NewReader("test")},
			sending.SendingCompleteAttachmentUploadParams{XSendmuxUploadToken: "upload-token", UploadID: "upl_a", ContentLength: 4},
		)
		if expected := origin + "/emails/attachment-uploads/upl_a"; requested != expected || !strings.Contains(origin, "//"+host+"/") {
			t.Errorf("base URL %q: upload went to %q (host %q), expected %q", baseURL, requested, host, expected)
		}
	}
}
