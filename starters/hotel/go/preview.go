package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"net/http"
	"net/url"
	"strings"
)

const previewCookie = "preview"

func (a *App) isPreview(r *http.Request) bool {
	cookie, err := r.Cookie(previewCookie)

	return err == nil && isEqual(cookie.Value, a.getPreviewToken())
}

// Squidex opens this address when an editor clicks the preview button.
func (a *App) startPreview(w http.ResponseWriter, r *http.Request) {
	if !isEqual(r.URL.Query().Get("secret"), a.config.PreviewSecret) {
		http.Error(w, "The preview secret is wrong.", http.StatusUnauthorized)
		return
	}

	a.setPreviewCookie(w, a.getPreviewToken(), 0)
	http.Redirect(w, r, toLocalPath(r.URL.Query().Get("path")), http.StatusFound)
}

func (a *App) exitPreview(w http.ResponseWriter, r *http.Request) {
	a.setPreviewCookie(w, "", -1)
	http.Redirect(w, r, toLocalPath(r.URL.Query().Get("path")), http.StatusFound)
}

func (a *App) setPreviewCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name:     previewCookie,
		Value:    value,
		Path:     "/",
		HttpOnly: true,
		MaxAge:   maxAge,
		SameSite: http.SameSiteLaxMode,
		Secure:   strings.HasPrefix(a.config.SiteURL, "https://"),
	})
}

// Nobody can create the value of the cookie without the secret.
func (a *App) getPreviewToken() string {
	hash := hmac.New(sha256.New, []byte(a.config.PreviewSecret))
	hash.Write([]byte(previewCookie))

	return hex.EncodeToString(hash.Sum(nil))
}

// Only redirect to our own pages. Browsers treat "//host" and "/\host" as other websites.
func toLocalPath(path string) string {
	target, err := url.Parse(strings.ReplaceAll(path, `\`, "/"))
	if err != nil || target.IsAbs() || target.Host != "" {
		return "/"
	}

	// Paths like "/.//host" are normalized to "//host".
	result := (&url.URL{Path: "/"}).JoinPath(target.EscapedPath())
	result.RawQuery = target.RawQuery

	return result.String()
}

func isEqual(actual, expected string) bool {
	return subtle.ConstantTimeCompare([]byte(actual), []byte(expected)) == 1
}
