package main

import (
	"context"
	"fmt"
	"net/http"
	"slices"
	"strings"
	"time"

	"golang.org/x/text/language"
	"golang.org/x/text/message"
)

var locales = []string{"en", "de"}

var germanMonths = []string{
	"Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember",
}

type localeKey struct{}

// Site provides the settings of the current request for templates and queries.
type Site struct {
	config Config

	IsPreview bool
	Locale    string
	// The path without language, for example "/hotels".
	Path string
}

func (a *App) newSite(r *http.Request) *Site {
	site := &Site{config: a.config, IsPreview: a.isPreview(r), Locale: "en"}

	if locale, ok := r.Context().Value(localeKey{}).(string); ok {
		site.Locale = locale
		site.Path = strings.TrimSuffix(r.URL.Path, "/")
	}

	return site
}

func (s *Site) Locales() []string {
	return locales
}

func (s *Site) OtherLocale() string {
	if s.Locale == "en" {
		return "de"
	}

	return "en"
}

func (s *Site) SquidexURL() string {
	return s.config.SquidexURL
}

func (s *Site) Text(key string) string {
	return texts[s.Locale][key]
}

func (s *Site) TextGroup(name string) []TextOption {
	return getTextGroup(s.Locale, name)
}

func (s *Site) URL(path string) string {
	return s.LocaleURL(path, s.Locale)
}

func (s *Site) LocaleURL(path, locale string) string {
	return fmt.Sprintf("%s/%s%s", s.config.SiteURL, locale, path)
}

func (s *Site) ImageURL(id, query string) string {
	return fmt.Sprintf("%s/api/assets/%s/%s?%s&auto=true", s.config.SquidexURL, s.config.AppName, id, query)
}

func (s *Site) FormatDate(value time.Time) string {
	value = value.UTC()

	if s.Locale == "de" {
		return fmt.Sprintf("%d. %s %d", value.Day(), germanMonths[value.Month()-1], value.Year())
	}

	return value.Format("January 2, 2006")
}

func (s *Site) FormatRating(value float64) string {
	return message.NewPrinter(language.Make(s.Locale)).Sprintf("%.1f", value)
}

func (s *Site) FormatPrice(value float64) string {
	// This adds the separators for thousands.
	number := message.NewPrinter(language.Make(s.Locale)).Sprintf("%.0f", value)

	if s.Locale == "de" {
		return number + "\u00a0€"
	}

	return "€" + number
}

func findLocale(path string) string {
	index := slices.IndexFunc(locales, func(x string) bool {
		return path == "/"+x || strings.HasPrefix(path, "/"+x+"/")
	})
	if index < 0 {
		return ""
	}

	return locales[index]
}

func trimLocale(path string) string {
	if path == "" {
		return ""
	}

	// All languages have two characters.
	return "/" + strings.TrimPrefix(path[3:], "/")
}

func withLocale(ctx context.Context, locale string) context.Context {
	return context.WithValue(ctx, localeKey{}, locale)
}
