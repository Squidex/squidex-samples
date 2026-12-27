package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const pingInterval = 25 * time.Second

type socketMessage struct {
	ID      string `json:"id,omitempty"`
	Type    string `json:"type"`
	Payload any    `json:"payload,omitempty"`
}

// Forwards changes from Squidex to the browser, so that the client secret stays on the server.
func (a *App) sendChanges(w http.ResponseWriter, r *http.Request) {
	if !a.isPreview(r) {
		http.Error(w, "Only available in the preview.", http.StatusUnauthorized)
		return
	}

	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Type", "text/event-stream")

	send := func(event string) error {
		if _, err := fmt.Fprint(w, event+"\n\n"); err != nil {
			return err
		}

		return http.NewResponseController(w).Flush()
	}

	// The browser connects again when the connection is closed and we use a new token.
	if err := a.subscribe(r.Context(), send); err != nil && r.Context().Err() == nil {
		log.Printf("The connection for the live preview has been closed: %v", err)
	}
}

// Sends an event for every content that has been changed in Squidex, also for drafts.
func (a *App) subscribe(ctx context.Context, send func(event string) error) error {
	if err := send("event: connected\ndata:"); err != nil {
		return err
	}

	socket, err := a.connect(ctx)
	if err != nil {
		return err
	}
	defer socket.CloseNow()

	if err := wsjson.Write(ctx, socket, socketMessage{Type: "connection_init"}); err != nil {
		return err
	}

	ctx, cancel := context.WithCancelCause(ctx)
	defer cancel(nil)

	types := make(chan string)
	go func() {
		for {
			var message socketMessage
			if err := wsjson.Read(ctx, socket, &message); err != nil {
				cancel(err)
				return
			}

			select {
			case types <- message.Type:
			case <-ctx.Done():
				return
			}
		}
	}()

	ticker := time.NewTicker(pingInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return context.Cause(ctx)
		case <-ticker.C:
			// Proxies close connections without traffic.
			err = send("event: ping\ndata:")
		case name := <-types:
			switch name {
			case "connection_ack":
				query := map[string]string{"query": "subscription { contentChanges { id } }"}

				err = wsjson.Write(ctx, socket, socketMessage{ID: "1", Type: "subscribe", Payload: query})
			case "ping":
				err = wsjson.Write(ctx, socket, socketMessage{Type: "pong"})
			case "next":
				err = send("data: changed")
			case "complete", "error":
				return fmt.Errorf("received message '%s'", name)
			}
		}

		if err != nil {
			return err
		}
	}
}

func (a *App) connect(ctx context.Context) (*websocket.Conn, error) {
	token, err := a.requestToken(ctx)
	if err != nil {
		return nil, err
	}

	address := strings.Replace(a.config.SquidexURL, "http", "ws", 1) + "/api/content/" + a.config.AppName + "/graphql"

	socket, _, err := websocket.Dial(ctx, address, &websocket.DialOptions{
		HTTPHeader:   http.Header{"Authorization": {"Bearer " + token}},
		Subprotocols: []string{"graphql-transport-ws"},
	})

	return socket, err
}

// The SDK has no support for subscriptions, therefore we need our own token.
func (a *App) requestToken(ctx context.Context) (string, error) {
	body := url.Values{
		"grant_type":    {"client_credentials"},
		"client_id":     {a.config.ClientID},
		"client_secret": {a.config.ClientSecret},
		"scope":         {"squidex-api"},
	}

	request, err := http.NewRequestWithContext(
		ctx, http.MethodPost, a.config.SquidexURL+"/identity-server/connect/token", strings.NewReader(body.Encode()))
	if err != nil {
		return "", err
	}

	request.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	response, err := http.DefaultClient.Do(request)
	if err != nil {
		return "", err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return "", fmt.Errorf("cannot get token, status %d", response.StatusCode)
	}

	var result struct {
		AccessToken string `json:"access_token"`
	}

	err = json.NewDecoder(response.Body).Decode(&result)
	return result.AccessToken, err
}
