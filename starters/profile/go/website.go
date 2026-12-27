package main

import (
	"bytes"
	"embed"
	"fmt"
	"html/template"
	"io/fs"
	"log"
	"net/http"
	"time"

	squidex "github.com/squidex/sdk-go"
)

//go:embed static
var staticFiles embed.FS

//go:embed templates
var templateFiles embed.FS

type Heading struct {
	Title string
	Class string
	// The link on the right is hidden if it has no URL.
	Link Link
}

type Link struct {
	Name string
	URL  string
	Icon string
}

type Photo struct {
	baseURL string
	mode    string

	ID     string
	Alt    string
	Class  string
	Width  int
	Height int
}

type Timeline struct {
	Count int
	Items []TimelineItem
}

type TimelineItem struct {
	Title string
	Text  string
	Logo  []string
	From  time.Time
	To    *time.Time
}

func newWebsite(client *squidex.Client, squidexURL, appName string) http.Handler {
	assetsURL := fmt.Sprintf("%s/api/assets/%s", squidexURL, appName)

	templates := template.Must(template.New("").Funcs(template.FuncMap{
		"add":     func(a, b int) int { return a + b },
		"heading": func(title, class string, link Link) Heading { return Heading{title, class, link} },
		"link":    func(name, url, icon string) Link { return Link{name, url, icon} },
		"photo": func(ids []string, mode, alt, class string, width, height int) Photo {
			photo := Photo{baseURL: assetsURL, mode: mode, Alt: alt, Class: class, Width: width, Height: height}
			if len(ids) > 0 {
				photo.ID = ids[0]
			}

			return photo
		},
	}).ParseFS(templateFiles, "templates/*.html"))

	static, err := fs.Sub(staticFiles, "static")
	if err != nil {
		log.Fatal(err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "public, max-age=3600")
		http.FileServerFS(static).ServeHTTP(w, r)
	})
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		// Without the buffer, an error in the middle of the page would return a broken page with the status 200.
		buffer := &bytes.Buffer{}

		profile, err := getProfile(r.Context(), client)
		if err == nil {
			err = templates.ExecuteTemplate(buffer, "layout.html", profile)
		}

		if err != nil {
			log.Print(err)
			http.Error(w, "The website is not available. Please try again later.", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		buffer.WriteTo(w)
	})

	return mux
}

func (b Basics) Links() []Link {
	links := []Link{}

	for _, link := range []Link{
		{"Github", b.GithubLink, "social-github"},
		{"Twitter", b.TwitterLink, "social-twitter"},
		{"LinkedIn", b.LinkedInLink, "social-linkedin"},
		{"Blog", b.BlogLink, "social-blog"},
	} {
		if link.URL != "" {
			links = append(links, link)
		}
	}

	return links
}

func (p *Profile) ExperienceTimeline() Timeline {
	timeline := Timeline{Count: 3}
	for _, x := range p.Experience {
		timeline.Items = append(timeline.Items, TimelineItem{x.Position, x.Company, x.Logo, x.From, x.To})
	}

	return timeline
}

func (p *Profile) EducationTimeline() Timeline {
	timeline := Timeline{Count: 1}
	for _, x := range p.Education {
		timeline.Items = append(timeline.Items, TimelineItem{x.Degree, x.School, x.Logo, x.From, x.To})
	}

	return timeline
}

func (t TimelineItem) Period() string {
	const format = "Jan 2006"

	to := "Now"
	if t.To != nil {
		to = t.To.Format(format)
	}

	return t.From.Format(format) + " - " + to
}

func (p Photo) URL(scale int) string {
	return fmt.Sprintf("%s/%s?width=%d&height=%d&mode=%s&auto=true", p.baseURL, p.ID, p.Width*scale, p.Height*scale, p.mode)
}

func (p Photo) SourceSet() template.Srcset {
	return template.Srcset(fmt.Sprintf("%s, %s 2x", p.URL(1), p.URL(2)))
}
