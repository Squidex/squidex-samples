package main

import (
	"net/http"
	"net/url"
	"strconv"
	"strings"
)

const (
	maxPage         = 10_000
	maxSearchLength = 100
)

type JournalModel struct {
	Category string
	HasOlder bool
	Page     int
	Posts    []PostCard
	Search   string
}

func (a *App) showContent(w http.ResponseWriter, r *http.Request, site *Site) error {
	slug := r.PathValue("slug")

	// The start page has its own address.
	if slug == "home" {
		http.Redirect(w, r, "/"+site.Locale, http.StatusFound)
		return nil
	}

	if slug == "" {
		slug = "home"
	}

	page, err := a.getPage(r.Context(), site, slug)
	if err != nil {
		return err
	}

	return a.render(w, r, "content", Page{Site: site, Title: page.Title, Description: page.Description, Model: page})
}

func (a *App) showJournal(w http.ResponseWriter, r *http.Request, site *Site) error {
	query := r.URL.Query()
	model := JournalModel{Page: 1}

	// Ignore unknown values, because they come from the address.
	if category := query.Get("category"); hasText("categories." + category) {
		model.Category = category
	}

	if page, err := strconv.Atoi(query.Get("page")); err == nil {
		model.Page = min(max(page, 1), maxPage)
	}

	search := []rune(strings.TrimSpace(query.Get("search")))
	model.Search = string(search[:min(len(search), maxSearchLength)])

	posts, total, err := a.getPosts(r.Context(), site, PostsQuery{
		Category: model.Category,
		Search:   model.Search,
		Page:     model.Page,
		Take:     postsPerPage,
	})
	if err != nil {
		return err
	}

	model.HasOlder = int64(model.Page*postsPerPage) < total
	model.Posts = posts

	return a.render(w, r, "journal", Page{Site: site, Title: site.Text("journal.title"), Description: site.Text("journal.intro"), Model: model})
}

func (a *App) showPost(w http.ResponseWriter, r *http.Request, site *Site) error {
	post, err := a.getPost(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	return a.render(w, r, "post", Page{
		Site:        site,
		Title:       post.Post.Title,
		Description: post.Post.Summary,
		Image:       post.Post.Cover,
		Model:       post,
	})
}

func (m JournalModel) URL(site *Site, category string, page int) string {
	query := url.Values{}

	if category != "" {
		query.Set("category", category)
	}

	if m.Search != "" {
		query.Set("search", m.Search)
	}

	if page > 1 {
		query.Set("page", strconv.Itoa(page))
	}

	result := url.URL{Path: "/" + site.Locale + "/journal", RawQuery: query.Encode()}
	return result.String()
}
