// Package squidex is the client library for the Squidex headless CMS.
package squidex

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

const defaultURL = "https://cloud.squidex.io"

// Renew the token before it expires, because the request also needs some time.
const tokenExpirationBuffer = time.Minute

// Options configures a [Client].
type Options struct {
	AppName      string
	ClientID     string
	ClientSecret string

	// URL of your Squidex installation. The default is Squidex Cloud.
	URL string

	// Headers are sent with each request.
	Headers map[string]string

	// HTTPClient can be used to configure timeouts and proxies. The default is [http.DefaultClient].
	HTTPClient *http.Client
}

// Client calls the API of one app. It is safe for concurrent use.
type Client struct {
	Apps           *AppsAPI
	Assets         *AssetsAPI
	Backups        *BackupsAPI
	Contents       *ContentsAPI
	Diagnostics    *DiagnosticsAPI
	EventConsumers *EventConsumersAPI
	History        *HistoryAPI
	Jobs           *JobsAPI
	Languages      *LanguagesAPI
	News           *NewsAPI
	Ping           *PingAPI
	Plans          *PlansAPI
	Rules          *RulesAPI
	Schemas        *SchemasAPI
	ScriptLogs     *ScriptLogsAPI
	Search         *SearchAPI
	Statistics     *StatisticsAPI
	Teams          *TeamsAPI
	Templates      *TemplatesAPI
	Translations   *TranslationsAPI
	UserManagement *UserManagementAPI
	Users          *UsersAPI

	options        Options
	token          string
	tokenExpiresAt time.Time
	tokenLock      sync.Mutex
}

// NewClient creates a client. It does not send a request.
func NewClient(options Options) (*Client, error) {
	if options.AppName == "" || options.ClientID == "" || options.ClientSecret == "" {
		return nil, errors.New("squidex: AppName, ClientID and ClientSecret are required")
	}

	if options.URL == "" {
		options.URL = defaultURL
	}

	if options.HTTPClient == nil {
		options.HTTPClient = http.DefaultClient
	}

	options.URL = strings.TrimRight(options.URL, "/")

	c := &Client{options: options}
	c.Apps = &AppsAPI{c}
	c.Assets = &AssetsAPI{c}
	c.Backups = &BackupsAPI{c}
	c.Contents = &ContentsAPI{c}
	c.Diagnostics = &DiagnosticsAPI{c}
	c.EventConsumers = &EventConsumersAPI{c}
	c.History = &HistoryAPI{c}
	c.Jobs = &JobsAPI{c}
	c.Languages = &LanguagesAPI{c}
	c.News = &NewsAPI{c}
	c.Ping = &PingAPI{c}
	c.Plans = &PlansAPI{c}
	c.Rules = &RulesAPI{c}
	c.Schemas = &SchemasAPI{c}
	c.ScriptLogs = &ScriptLogsAPI{c}
	c.Search = &SearchAPI{c}
	c.Statistics = &StatisticsAPI{c}
	c.Teams = &TeamsAPI{c}
	c.Templates = &TemplatesAPI{c}
	c.Translations = &TranslationsAPI{c}
	c.UserManagement = &UserManagementAPI{c}
	c.Users = &UsersAPI{c}

	return c, nil
}

// Ptr returns a pointer to the value. Use it for optional properties and parameters.
func Ptr[T any](value T) *T {
	return &value
}

func (c *Client) send(ctx context.Context, r *request) (*http.Response, error) {
	token, err := c.getToken(ctx)
	if err != nil {
		return nil, err
	}

	res, err := c.sendWithToken(ctx, r, token)
	if err != nil || res.StatusCode != http.StatusUnauthorized || !r.canRepeat() {
		return res, err
	}

	res.Body.Close()
	c.clearToken(token)

	if token, err = c.getToken(ctx); err != nil {
		return nil, err
	}

	return c.sendWithToken(ctx, r, token)
}

func (c *Client) sendWithToken(ctx context.Context, r *request, token string) (*http.Response, error) {
	req, err := r.build(ctx, c.options.URL, c.options.AppName)
	if err != nil {
		return nil, err
	}

	for name, value := range c.options.Headers {
		req.Header.Set(name, value)
	}

	req.Header.Set("Authorization", "Bearer "+token)

	return c.options.HTTPClient.Do(req)
}

func (c *Client) getToken(ctx context.Context) (string, error) {
	// Concurrent requests wait for the same token.
	c.tokenLock.Lock()
	defer c.tokenLock.Unlock()

	if c.token != "" && time.Now().Before(c.tokenExpiresAt) {
		return c.token, nil
	}

	body := url.Values{
		"grant_type":    {"client_credentials"},
		"client_id":     {c.options.ClientID},
		"client_secret": {c.options.ClientSecret},
		"scope":         {"squidex-api"},
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.options.URL+"/identity-server/connect/token", strings.NewReader(body.Encode()))
	if err != nil {
		return "", err
	}

	for name, value := range c.options.Headers {
		req.Header.Set(name, value)
	}

	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	res, err := c.options.HTTPClient.Do(req)
	if err != nil {
		return "", err
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		return "", newError(res)
	}

	var result struct {
		AccessToken string `json:"access_token"`
		ExpiresIn   int    `json:"expires_in"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return "", fmt.Errorf("squidex: invalid token response: %w", err)
	}

	c.token = result.AccessToken
	c.tokenExpiresAt = time.Now().Add(time.Duration(result.ExpiresIn)*time.Second - tokenExpirationBuffer)

	return c.token, nil
}

func (c *Client) clearToken(token string) {
	c.tokenLock.Lock()
	defer c.tokenLock.Unlock()

	// Another request could have renewed the token already.
	if c.token == token {
		c.token = ""
	}
}

func (c *Client) download(ctx context.Context, r *request) (io.ReadCloser, error) {
	res, err := c.send(ctx, r)
	if err != nil {
		return nil, err
	}

	if res.StatusCode >= 300 {
		defer res.Body.Close()
		return nil, newError(res)
	}

	return res.Body, nil
}

func send[T any](ctx context.Context, c *Client, r *request) (T, error) {
	var result T

	body, err := c.download(ctx, r)
	if err != nil {
		return result, err
	}
	defer body.Close()

	// Some endpoints have no content.
	if err := json.NewDecoder(body).Decode(&result); err != nil && !errors.Is(err, io.EOF) {
		return result, fmt.Errorf("squidex: invalid response: %w", err)
	}

	return result, nil
}
