package main

import (
	"errors"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	squidex "github.com/squidex/sdk-go"
)

var errNotFound = errors.New("not found")

type App struct {
	cache  *Cache
	client *squidex.Client
	config Config
}

type handler func(w http.ResponseWriter, r *http.Request, site *Site) error

func newApp(config Config) (*App, error) {
	client, err := squidex.NewClient(squidex.Options{
		AppName:      config.AppName,
		ClientID:     config.ClientID,
		ClientSecret: config.ClientSecret,
		HTTPClient:   &http.Client{Timeout: 30 * time.Second},
		URL:          config.SquidexURL,
	})
	if err != nil {
		return nil, err
	}

	return &App{newCache(), client, config}, nil
}

func (a *App) routes() http.Handler {
	pages := http.NewServeMux()
	pages.HandleFunc("GET /{$}", a.cached(a.showContent, "hotels", "pages", "posts"))
	pages.HandleFunc("GET /{slug}", a.cached(a.showContent, "hotels", "pages", "posts"))
	pages.HandleFunc("GET /hotels", a.cached(a.showHotels, "hotels", "pages"))
	pages.HandleFunc("GET /hotels/{slug}", a.cached(a.showHotel, "hotels", "pages"))
	pages.HandleFunc("POST /hotels/{slug}", a.handle(a.requestBooking))
	pages.HandleFunc("GET /journal", a.cached(a.showJournal, "pages", "posts"))
	pages.HandleFunc("GET /journal/{slug}", a.cached(a.showPost, "authors", "hotels", "pages", "posts"))
	pages.HandleFunc("GET /journal/rss.xml", a.cached(a.showFeed, "posts"))
	pages.HandleFunc("/", a.handle(a.showNotFound))

	others := http.NewServeMux()
	others.HandleFunc("GET /api/preview", a.startPreview)
	others.HandleFunc("GET /api/preview/exit", a.exitPreview)
	others.HandleFunc("GET /api/preview/live", a.sendChanges)
	others.HandleFunc("POST /api/revalidate", a.revalidate)
	others.HandleFunc("GET /css/", serveStatic)
	others.HandleFunc("GET /editor/", serveStatic)
	others.HandleFunc("GET /editor/squidex.js", a.redirectToEditorSDK)
	others.HandleFunc("GET /fonts/", serveStatic)
	others.HandleFunc("GET /js/", serveStatic)
	others.HandleFunc("GET /sitemap.xml", a.cached(a.showSitemap, "hotels", "pages", "posts"))
	others.HandleFunc("/", a.handle(a.redirectToLocale))

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		locale := findLocale(r.URL.Path)
		if locale == "" {
			others.ServeHTTP(w, r)
			return
		}

		// The routes for pages do not contain the language.
		request := r.WithContext(withLocale(r.Context(), locale))
		request.URL = &url.URL{
			Path:     trimLocale(r.URL.Path),
			RawPath:  trimLocale(r.URL.RawPath),
			RawQuery: r.URL.RawQuery,
		}

		pages.ServeHTTP(w, request)
	})
}

func (a *App) handle(next handler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		site := a.newSite(r)

		err := next(w, r, site)
		if errors.Is(err, errNotFound) {
			err = a.showNotFound(w, r, site)
		}

		if err != nil {
			log.Printf("%s %s: %v", r.Method, r.URL, err)
			http.Error(w, "The website is not available. Please try again later.", http.StatusInternalServerError)
		}
	}
}

func (a *App) cached(next handler, schemas ...string) http.HandlerFunc {
	return a.cache.handle(a.handle(next), a.isPreview, schemas)
}

func (a *App) showNotFound(w http.ResponseWriter, r *http.Request, site *Site) error {
	return a.render(w, r, "not-found", Page{Site: site, Status: http.StatusNotFound, Title: site.Text("notFound.title")})
}

// Adds the language of the browser to addresses without language.
func (a *App) redirectToLocale(w http.ResponseWriter, r *http.Request, site *Site) error {
	if strings.HasPrefix(r.URL.Path, "/api/") || strings.Contains(r.URL.Path, ".") {
		return errNotFound
	}

	locale := "en"
	if strings.HasPrefix(strings.ToLower(r.Header.Get("Accept-Language")), "de") {
		locale = "de"
	}

	target := "/" + locale + strings.TrimSuffix(r.URL.EscapedPath(), "/")
	if r.URL.RawQuery != "" {
		target += "?" + r.URL.RawQuery
	}

	http.Redirect(w, r, target, http.StatusFound)
	return nil
}
