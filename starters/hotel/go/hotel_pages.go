package main

import (
	"errors"
	"log"
	"net/http"
	"net/url"
	"slices"
	"strconv"
)

const maxFormBytes = 64 * 1024

var hotelPrices = []float64{175, 200, 250}

type HotelsModel struct {
	Amenities []Amenity
	Amenity   string
	Hotels    []HotelCard
	MaxPrice  float64
	Prices    []float64
}

type HotelModel struct {
	*HotelDetails
	Booking BookingForm
	Review  ReviewForm
}

type RoomModel struct {
	*RoomDetails
	Booking BookingForm
}

type RoomTable struct {
	HotelSlug string
	Rooms     []Room
}

func (a *App) showHotels(w http.ResponseWriter, r *http.Request, site *Site) error {
	amenities, err := a.getAmenities(r.Context(), site)
	if err != nil {
		return err
	}

	model := HotelsModel{Amenities: amenities, Prices: hotelPrices}
	amenityID := ""

	// The address contains the slug, but hotels reference the ID. Unknown values are ignored.
	for _, amenity := range amenities {
		if amenity.Data.Slug == r.URL.Query().Get("amenity") {
			model.Amenity = amenity.Data.Slug
			amenityID = amenity.ID
		}
	}

	if price, err := strconv.ParseFloat(r.URL.Query().Get("maxPrice"), 64); err == nil && slices.Contains(hotelPrices, price) {
		model.MaxPrice = price
	}

	hotels, err := a.getHotels(r.Context(), site, amenityID, model.MaxPrice)
	if err != nil {
		return err
	}

	model.Hotels = hotels

	return a.render(w, r, "hotels", Page{Site: site, Title: site.Text("hotels.title"), Description: site.Text("hotels.intro"), Model: model})
}

func (a *App) showHotel(w http.ResponseWriter, r *http.Request, site *Site) error {
	return a.renderHotel(w, r, site, newBookingForm(r), ReviewForm{IsSent: r.URL.Query().Get("reviewed") == "true"})
}

// Both forms are sent to the address of the page.
func (a *App) postHotel(w http.ResponseWriter, r *http.Request, site *Site) error {
	r.Body = http.MaxBytesReader(w, r.Body, maxFormBytes)

	if r.URL.Query().Get("form") == "review" {
		return a.sendReview(w, r, site)
	}

	booking := parseBooking(r)

	if errors := booking.validate(); len(errors) > 0 {
		return a.renderHotel(w, r, site, BookingForm{Booking: booking, Errors: errors}, ReviewForm{})
	}

	hotel, err := a.getHotel(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	if err := a.createBooking(r.Context(), site, hotel.ID, []string{}, booking); err != nil {
		log.Printf("Failed to create the booking request: %v", err)
		return a.renderHotel(w, r, site, BookingForm{Booking: booking, HasFailed: true}, ReviewForm{})
	}

	// Redirect, so that the request is not sent again when the page is reloaded.
	http.Redirect(w, r, getHotelURL(site, HotelCard{Slug: url.PathEscape(hotel.Data.Slug)})+"?sent=true#booking", http.StatusSeeOther)
	return nil
}

func (a *App) sendReview(w http.ResponseWriter, r *http.Request, site *Site) error {
	review := parseReview(r)

	if errors := review.validate(); len(errors) > 0 {
		return a.renderHotel(w, r, site, newBookingForm(r), ReviewForm{Review: review, Errors: errors})
	}

	hotel, err := a.getHotel(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	if err := a.createReview(r.Context(), hotel.ID, review); err != nil {
		log.Printf("Failed to create the review: %v", err)
		return a.renderHotel(w, r, site, newBookingForm(r), ReviewForm{Review: review, HasFailed: true})
	}

	http.Redirect(w, r, getHotelURL(site, HotelCard{Slug: url.PathEscape(hotel.Data.Slug)})+"?reviewed=true#reviews", http.StatusSeeOther)
	return nil
}

func (a *App) renderHotel(w http.ResponseWriter, r *http.Request, site *Site, booking BookingForm, review ReviewForm) error {
	details, err := a.getHotelDetails(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	hotel := details.Hotel.Data

	return a.render(w, r, "hotel", Page{
		Site:        site,
		Title:       hotel.Name,
		Description: hotel.Summary,
		Image:       first(hotel.Photos),
		Model:       HotelModel{details, booking, review},
	})
}

func (a *App) showRoom(w http.ResponseWriter, r *http.Request, site *Site) error {
	err := a.renderRoom(w, r, site, newBookingForm(r))
	if !errors.Is(err, errNotFound) {
		return err
	}

	// The preview button in Squidex only knows the ID of the hotel.
	hotels, err := a.getHotelsByID(r.Context(), site, []string{r.PathValue("slug")})
	if err != nil {
		return err
	}

	if len(hotels) == 0 {
		return errNotFound
	}

	http.Redirect(w, r, getRoomURL(site, hotels[0].Slug, r.PathValue("room")), http.StatusFound)
	return nil
}

func (a *App) requestRoom(w http.ResponseWriter, r *http.Request, site *Site) error {
	r.Body = http.MaxBytesReader(w, r.Body, maxFormBytes)

	booking := parseBooking(r)

	if errors := booking.validate(); len(errors) > 0 {
		return a.renderRoom(w, r, site, BookingForm{Booking: booking, Errors: errors})
	}

	details, err := a.getRoomDetails(r.Context(), site, r.PathValue("slug"), r.PathValue("room"))
	if err != nil {
		return err
	}

	if err := a.createBooking(r.Context(), site, details.Hotel.ID, []string{details.Room.ID}, booking); err != nil {
		log.Printf("Failed to create the booking request: %v", err)
		return a.renderRoom(w, r, site, BookingForm{Booking: booking, HasFailed: true})
	}

	http.Redirect(w, r, getRoomURL(site, details.Hotel.Data.Slug, details.Room.Data.Slug)+"?sent=true#booking", http.StatusSeeOther)
	return nil
}

func (a *App) renderRoom(w http.ResponseWriter, r *http.Request, site *Site, booking BookingForm) error {
	details, err := a.getRoomDetails(r.Context(), site, r.PathValue("slug"), r.PathValue("room"))
	if err != nil {
		return err
	}

	hotel := details.Hotel.Data
	room := details.Room.Data

	return a.render(w, r, "room", Page{
		Site:        site,
		Title:       room.Name + ", " + hotel.Name,
		Description: hotel.Summary,
		Image:       first(room.Photos),
		Breadcrumbs: []Breadcrumb{
			{site.Text("hotels.title"), "/" + site.Locale + "/hotels"},
			{hotel.Name, getHotelURL(site, HotelCard{Slug: hotel.Slug})},
		},
		Model: RoomModel{details, booking},
	})
}

func (d HotelDetails) RoomTable() RoomTable {
	return RoomTable{d.Hotel.Data.Slug, d.Rooms}
}

func (d RoomDetails) RoomTable() RoomTable {
	return RoomTable{d.Hotel.Data.Slug, d.Others}
}

func getRoomURL(site *Site, hotelSlug, roomSlug string) string {
	return "/" + site.Locale + "/hotels/" + url.PathEscape(hotelSlug) + "/rooms/" + url.PathEscape(roomSlug)
}
