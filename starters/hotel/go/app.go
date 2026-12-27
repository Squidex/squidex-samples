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
	pages.HandleFunc("GET /{$}", a.cachedPage(a.showContent, "hotels", "offers", "posts"))
	pages.HandleFunc("GET /{slug}", a.cachedPage(a.showContent, "hotels", "offers", "posts"))
	pages.HandleFunc("GET /destinations", a.cachedPage(a.showDestinations, "destinations"))
	pages.HandleFunc("GET /destinations/{slug}", a.cachedPage(a.showDestination, "destinations", "hotels", "posts"))
	pages.HandleFunc("GET /hotels", a.cachedPage(a.showHotels, "amenities", "hotels"))
	pages.HandleFunc("GET /hotels/{slug}", a.cachedPage(a.showHotel, "amenities", "destinations", "hotels", "offers", "reviews", "rooms"))
	pages.HandleFunc("POST /hotels/{slug}", a.handle(a.postHotel))
	pages.HandleFunc("GET /hotels/{slug}/rooms/{room}", a.cachedPage(a.showRoom, "hotels", "rooms"))
	pages.HandleFunc("POST /hotels/{slug}/rooms/{room}", a.handle(a.requestRoom))
	pages.HandleFunc("GET /journal", a.cachedPage(a.showJournal, "posts"))
	pages.HandleFunc("GET /journal/{slug}", a.cachedPage(a.showPost, "authors", "hotels", "posts"))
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
	others.HandleFunc("GET /sitemap.xml", a.cached(a.showSitemap, "destinations", "hotels", "pages", "posts", "rooms"))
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

// The menu contains pages and the footer the settings.
func (a *App) cachedPage(next handler, schemas ...string) http.HandlerFunc {
	return a.cached(next, append(schemas, "pages", "settings")...)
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
