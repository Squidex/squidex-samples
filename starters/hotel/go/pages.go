package main

import (
	"log"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
)

const (
	maxFormBytes    = 64 * 1024
	maxPage         = 10_000
	maxSearchLength = 100
)

var hotelPrices = []float64{175, 200, 250}

type HotelsModel struct {
	Amenity  string
	Hotels   []HotelCard
	MaxPrice float64
	Prices   []float64
}

type HotelModel struct {
	Hotel *Hotel
	Form  BookingForm
}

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

func (a *App) showHotels(w http.ResponseWriter, r *http.Request, site *Site) error {
	model := HotelsModel{Prices: hotelPrices}

	// Ignore unknown values, because they come from the address.
	if amenity := r.URL.Query().Get("amenity"); hasText("amenities." + amenity) {
		model.Amenity = amenity
	}

	if price, err := strconv.ParseFloat(r.URL.Query().Get("maxPrice"), 64); err == nil && slices.Contains(hotelPrices, price) {
		model.MaxPrice = price
	}

	hotels, err := a.getHotels(r.Context(), site, model.Amenity, model.MaxPrice)
	if err != nil {
		return err
	}

	model.Hotels = hotels

	return a.render(w, r, "hotels", Page{Site: site, Title: site.Text("hotels.title"), Description: site.Text("hotels.intro"), Model: model})
}

func (a *App) showHotel(w http.ResponseWriter, r *http.Request, site *Site) error {
	form := BookingForm{Booking: Booking{Guests: "2"}, IsSent: r.URL.Query().Get("sent") == "true"}

	return a.renderHotel(w, r, site, form)
}

func (a *App) requestBooking(w http.ResponseWriter, r *http.Request, site *Site) error {
	r.Body = http.MaxBytesReader(w, r.Body, maxFormBytes)

	booking := parseBooking(r)

	if errors := booking.validate(); len(errors) > 0 {
		return a.renderHotel(w, r, site, BookingForm{Booking: booking, Errors: errors})
	}

	hotel, err := a.getHotel(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	if err := a.createBooking(r.Context(), hotel.ID, booking); err != nil {
		log.Printf("Failed to create the booking request: %v", err)
		return a.renderHotel(w, r, site, BookingForm{Booking: booking, HasFailed: true})
	}

	// Redirect, so that the request is not sent again when the page is reloaded.
	http.Redirect(w, r, getHotelURL(site, HotelCard{Slug: url.PathEscape(hotel.Slug)})+"?sent=true#booking", http.StatusSeeOther)
	return nil
}

func (a *App) renderHotel(w http.ResponseWriter, r *http.Request, site *Site, form BookingForm) error {
	hotel, err := a.getHotel(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	return a.render(w, r, "hotel", Page{
		Site:        site,
		Title:       hotel.Name,
		Description: hotel.Summary,
		Image:       first(hotel.Photos),
		Model:       HotelModel{hotel, form},
	})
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
