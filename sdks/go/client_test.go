package squidex

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"
)

func TestShouldRequestTokenOnce(t *testing.T) {
	client, tokens := createFakeServer(t, func(w http.ResponseWriter, r *http.Request) {})

	var group sync.WaitGroup
	for range 20 {
		group.Go(func() {
			if _, err := client.Schemas.GetSchemas(t.Context()); err != nil {
				t.Error(err)
			}
		})
	}
	group.Wait()

	assertEqual(t, tokens.Load(), 1)
}

func TestShouldRenewRejectedToken(t *testing.T) {
	client, tokens := createFakeServer(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") == "Bearer token1" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}

		fmt.Fprint(w, `{"items": [{"name": "blog"}]}`)
	})

	schemas, err := client.Schemas.GetSchemas(t.Context())
	if err != nil {
		t.Fatal(err)
	}

	assertEqual(t, schemas.Items[0].Name, "blog")
	assertEqual(t, tokens.Load(), 2)
}

func TestShouldFormatParameters(t *testing.T) {
	var actual *http.Request
	client, _ := createFakeServer(t, func(w http.ResponseWriter, r *http.Request) { actual = r })

	options := &ContentsGetContentsOptions{Top: Ptr(20000000.0), Filter: Ptr("a eq 'ä&b'"), Languages: Ptr("de"), Unpublished: Ptr(true)}
	if _, err := client.Contents.GetContents(t.Context(), "my/schema", options); err != nil {
		t.Fatal(err)
	}

	assertEqual(t, actual.URL.EscapedPath(), "/api/content/my%20app/my%2Fschema")
	assertEqual(t, actual.URL.Query().Encode(), "%24filter=a+eq+%27%C3%A4%26b%27&%24top=20000000")
	assertEqual(t, actual.Header.Get("X-Languages"), "de")
	assertEqual(t, actual.Header.Get("X-Unpublished"), "true")
	assertEqual(t, actual.Header.Get("X-Custom"), "1")
}

func TestShouldCancelRequest(t *testing.T) {
	client, _ := createFakeServer(t, func(w http.ResponseWriter, r *http.Request) {})

	ctx, cancel := context.WithCancel(t.Context())
	cancel()

	if _, err := client.Schemas.GetSchemas(ctx); err == nil {
		t.Fatal("expected an error")
	}
}

func createFakeServer(t *testing.T, handler http.HandlerFunc) (*Client, *atomicInt) {
	tokens := &atomicInt{}

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/identity-server/connect/token" {
			token := fmt.Sprintf("token%d", tokens.Add(1))
			json.NewEncoder(w).Encode(map[string]any{"access_token": token, "expires_in": 3600})
			return
		}

		handler(w, r)
	}))
	t.Cleanup(server.Close)

	client, err := NewClient(Options{
		AppName:      "my app",
		ClientID:     "client",
		ClientSecret: "secret",
		Headers:      map[string]string{"X-Custom": "1"},
		URL:          server.URL + "/",
	})
	if err != nil {
		t.Fatal(err)
	}

	return client, tokens
}

type atomicInt struct{ value atomic.Int32 }

func (a *atomicInt) Add(delta int32) int32 { return a.value.Add(delta) }
func (a *atomicInt) Load() int             { return int(a.value.Load()) }
