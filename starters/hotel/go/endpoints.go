package main

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"encoding/xml"
	"io"
	"net/http"
	"slices"
)

type feed struct {
	XMLName xml.Name    `xml:"rss"`
	Version string      `xml:"version,attr"`
	Channel feedChannel `xml:"channel"`
}

type feedChannel struct {
	Title       string     `xml:"title"`
	Link        string     `xml:"link"`
	Description string     `xml:"description"`
	Language    string     `xml:"language"`
	Items       []feedItem `xml:"item"`
}

type feedItem struct {
	Title       string `xml:"title"`
	Link        string `xml:"link"`
	GUID        string `xml:"guid"`
	Published   string `xml:"pubDate"`
	Description string `xml:"description"`
}

type sitemap struct {
	XMLName xml.Name     `xml:"http://www.sitemaps.org/schemas/sitemap/0.9 urlset"`
	URLs    []sitemapURL `xml:"url"`
}

type sitemapURL struct {
	Location string `xml:"loc"`
}

// Called by the rule "Update website" in Squidex when a content has been changed.
func (a *App) revalidate(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxFormBytes))
	if err != nil {
		http.Error(w, "The body is not valid.", http.StatusBadRequest)
		return
	}

	hash := sha256.Sum256(append(body, a.config.RevalidateSecret...))

	if !isEqual(r.Header.Get("X-Signature"), base64.StdEncoding.EncodeToString(hash[:])) {
		http.Error(w, "The signature is wrong.", http.StatusUnauthorized)
		return
	}

	var request struct {
		Schema string `json:"schema"`
	}
	if err := json.Unmarshal(body, &request); err != nil {
		http.Error(w, "The body is not valid.", http.StatusBadRequest)
		return
	}

	a.cache.remove(request.Schema)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"revalidated": request.Schema})
}

func (a *App) redirectToEditorSDK(w http.ResponseWriter, r *http.Request) {
	http.Redirect(w, r, a.config.SquidexURL+"/scripts/editor-sdk.js", http.StatusFound)
}

func (a *App) showFeed(w http.ResponseWriter, r *http.Request, site *Site) error {
	posts, _, err := a.getPosts(r.Context(), site, PostsQuery{Take: 20})
	if err != nil {
		return err
	}

	channel := feedChannel{
		Title:       "Quiet Hours – " + site.Text("journal.title"),
		Link:        site.URL("/journal"),
		Description: site.Text("journal.intro"),
		Language:    site.Locale,
	}

	for _, post := range posts {
		link := site.URL("/journal/" + post.Slug)

		channel.Items = append(channel.Items, feedItem{post.Title, link, link, post.Published.UTC().Format(http.TimeFormat), post.Summary})
	}

	return writeXML(w, "application/rss+xml", feed{Version: "2.0", Channel: channel})
}

func (a *App) showSitemap(w http.ResponseWriter, r *http.Request, site *Site) error {
	destinations, err := a.getDestinations(r.Context(), site)
	if err != nil {
		return err
	}

	hotels, err := a.getHotels(r.Context(), site, "", 0)
	if err != nil {
		return err
	}

	pages, err := a.getPages(r.Context(), site)
	if err != nil {
		return err
	}

	posts, _, err := a.getPosts(r.Context(), site, PostsQuery{Take: 200})
	if err != nil {
		return err
	}

	rooms, err := a.getRooms(r.Context(), site, "")
	if err != nil {
		return err
	}

	// The slugs are the same for all languages.
	paths := []string{"/destinations", "/hotels", "/journal"}

	for _, page := range pages {
		if page.Slug == "home" {
			paths = append(paths, "")
		} else {
			paths = append(paths, "/"+page.Slug)
		}
	}

	for _, destination := range destinations {
		paths = append(paths, "/destinations/"+destination.Data.Slug)
	}

	for _, hotel := range hotels {
		paths = append(paths, "/hotels/"+hotel.Slug)

		for _, room := range rooms {
			if slices.Contains(room.Data.Hotel, hotel.ID) {
				paths = append(paths, "/hotels/"+hotel.Slug+"/rooms/"+room.Data.Slug)
			}
		}
	}

	for _, post := range posts {
		paths = append(paths, "/journal/"+post.Slug)
	}

	result := sitemap{}
	for _, path := range paths {
		for _, locale := range locales {
			result.URLs = append(result.URLs, sitemapURL{site.LocaleURL(path, locale)})
		}
	}

	return writeXML(w, "application/xml", result)
}

func writeXML(w http.ResponseWriter, contentType string, value any) error {
	data, err := xml.MarshalIndent(value, "", "  ")
	if err != nil {
		return err
	}

	w.Header().Set("Content-Type", contentType+"; charset=utf-8")
	_, err = w.Write(append([]byte(xml.Header), data...))
	return err
}
