package main

import (
	"bytes"
	"crypto/sha256"
	"embed"
	"fmt"
	"html/template"
	"net/http"
	"net/url"
	"path"
	"strings"
)

//go:embed static
var staticFiles embed.FS

//go:embed templates
var templateFiles embed.FS

var templates = loadTemplates()

// Page is the model of all files in templates/pages.
type Page struct {
	Site        *Site
	Status      int
	Title       string
	Description string
	Image       string
	Breadcrumbs []Breadcrumb
	Menu        []MenuItem
	Settings    *Settings
	Model       any
}

type Breadcrumb struct {
	Name string
	URL  string
}

// View is the model of all files in templates/components.
type View struct {
	Site  *Site
	Model any
}

type Photo struct {
	Site    *Site
	ID      string
	Alt     string
	Sizes   string
	Class   string
	IsEager bool
}

func loadTemplates() map[string]*template.Template {
	css, err := staticFiles.ReadFile("static/css/site.css")
	if err != nil {
		panic(err)
	}

	// Browsers load the styles again, when they have been changed.
	styleURL := fmt.Sprintf("/css/site.css?v=%x", sha256.Sum256(css))

	functions := template.FuncMap{
		"add":    func(a, b int) int { return a + b },
		"offers": func(offers []Offer) OfferListSection { return OfferListSection{Offers: offers} },
		"parts":  getTextParts,
		// Templates only allow links with http, https and mailto.
		"phoneURL": func(phone string) template.URL {
			return template.URL("tel:" + url.PathEscape(strings.ReplaceAll(phone, " ", "")))
		},
		"photo": func(site *Site, id, alt, sizes, class string) Photo {
			return Photo{site, id, alt, sizes, class, false}
		},
		"photoEager": func(site *Site, id, alt, sizes, class string) Photo {
			return Photo{site, id, alt, sizes, class, true}
		},
		"reviews":  func(reviews []Review, form ReviewForm) ReviewList { return ReviewList{reviews, form} },
		"stars":    func(value int, label string) Stars { return Stars{value, label} },
		"styleURL": func() string { return styleURL },
		"view":     func(site *Site, model any) View { return View{site, model} },
	}

	base := template.Must(template.New("").Funcs(functions).ParseFS(templateFiles, "templates/*.html", "templates/components/*.html"))

	files, err := templateFiles.ReadDir("templates/pages")
	if err != nil {
		panic(err)
	}

	result := map[string]*template.Template{}
	for _, file := range files {
		page := template.Must(base.Clone())

		result[strings.TrimSuffix(file.Name(), ".html")] = template.Must(page.ParseFS(templateFiles, "templates/pages/"+file.Name()))
	}

	return result
}

func (p Photo) URL() string {
	return p.Site.ImageURL(p.ID, "width=800&mode=Max")
}

func (p Photo) SourceSet() template.Srcset {
	urls := []string{}
	for _, width := range []int{400, 800, 1600} {
		urls = append(urls, fmt.Sprintf("%s %dw", p.Site.ImageURL(p.ID, fmt.Sprintf("width=%d&mode=Max", width)), width))
	}

	return template.Srcset(strings.Join(urls, ", "))
}

func (a *App) render(w http.ResponseWriter, r *http.Request, name string, page Page) error {
	menu, err := a.getMenu(r.Context(), page.Site)
	if err != nil {
		return err
	}

	settings, err := a.getSettings(r.Context(), page.Site)
	if err != nil {
		return err
	}

	page.Menu = menu
	page.Settings = settings
	if page.Status == 0 {
		page.Status = http.StatusOK
	}

	// Without the buffer, an error in the middle of the page would return a broken page with the status 200.
	buffer := &bytes.Buffer{}
	if err := templates[name].ExecuteTemplate(buffer, "layout.html", page); err != nil {
		return err
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(page.Status)
	_, err = buffer.WriteTo(w)
	return err
}

func serveStatic(w http.ResponseWriter, r *http.Request) {
	name := "static" + path.Clean(r.URL.Path)

	// Do not show the content of folders.
	if file, err := staticFiles.ReadFile(name); err != nil || len(file) == 0 {
		http.NotFound(w, r)
		return
	}

	w.Header().Set("Cache-Control", "public, max-age=3600")
	http.ServeFileFS(w, r, staticFiles, name)
}
