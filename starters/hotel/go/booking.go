package main

import (
	"context"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	squidex "github.com/squidex/sdk-go"
)

const (
	maxNameLength    = 100
	maxMessageLength = 2000
)

type Booking struct {
	Name      string
	Email     string
	Arrival   string
	Departure string
	Guests    string
	Message   string
	// People do not see this field, so only bots fill it.
	Website string
}

type BookingForm struct {
	Booking   Booking
	Errors    map[string]bool
	HasFailed bool
	IsSent    bool
}

type BookingField struct {
	Name         string
	Type         string
	Value        string
	AutoComplete string
}

type invariant[T any] map[string]T

type bookingData struct {
	Name      invariant[string]   `json:"name"`
	Email     invariant[string]   `json:"email"`
	Hotel     invariant[[]string] `json:"hotel"`
	Room      invariant[[]string] `json:"room"`
	Arrival   invariant[string]   `json:"arrival"`
	Departure invariant[string]   `json:"departure"`
	Guests    invariant[int]      `json:"guests"`
	Message   invariant[string]   `json:"message"`
	// The rule in Squidex answers in this language.
	Language invariant[string] `json:"language"`
}

func parseBooking(r *http.Request) Booking {
	return Booking{
		Name:      strings.TrimSpace(r.PostFormValue("name")),
		Email:     strings.TrimSpace(r.PostFormValue("email")),
		Arrival:   r.PostFormValue("arrival"),
		Departure: r.PostFormValue("departure"),
		Guests:    r.PostFormValue("guests"),
		Message:   r.PostFormValue("message"),
		Website:   r.PostFormValue("website"),
	}
}

func (f BookingForm) Fields() []BookingField {
	return []BookingField{
		{"name", "text", f.Booking.Name, "name"},
		{"email", "email", f.Booking.Email, "email"},
		{"arrival", "date", f.Booking.Arrival, ""},
		{"departure", "date", f.Booking.Departure, ""},
		{"guests", "number", f.Booking.Guests, ""},
	}
}

func (b Booking) validate() map[string]bool {
	errors := map[string]bool{}

	if b.Name == "" || utf8.RuneCountInString(b.Name) > maxNameLength {
		errors["name"] = true
	}

	address, err := mail.ParseAddress(b.Email)
	if err != nil || address.Address != b.Email || !strings.Contains(b.Email[strings.LastIndex(b.Email, "@"):], ".") {
		errors["email"] = true
	}

	arrival, errArrival := time.Parse(time.DateOnly, b.Arrival)
	if errArrival != nil || arrival.Before(time.Now().UTC().Truncate(24*time.Hour)) {
		errors["arrival"] = true
	}

	departure, errDeparture := time.Parse(time.DateOnly, b.Departure)
	if errDeparture != nil || (errArrival == nil && !departure.After(arrival)) {
		errors["departure"] = true
	}

	guests, err := strconv.Atoi(b.Guests)
	if err != nil || guests < 1 || guests > 8 {
		errors["guests"] = true
	}

	return errors
}

func newBookingForm(r *http.Request) BookingForm {
	return BookingForm{Booking: Booking{Guests: "2"}, IsSent: r.URL.Query().Get("sent") == "true"}
}

func (a *App) createBooking(ctx context.Context, site *Site, hotelID string, roomIDs []string, booking Booking) error {
	// Pretend that everything is fine, so that bots do not try again.
	if booking.Website != "" {
		return nil
	}

	guests, err := strconv.Atoi(booking.Guests)
	if err != nil {
		return err
	}

	message := []rune(booking.Message)

	_, err = squidex.ContentsOf[bookingData](a.client, "booking-requests").Create(ctx, bookingData{
		Name:      invariant[string]{"iv": booking.Name},
		Email:     invariant[string]{"iv": booking.Email},
		Hotel:     invariant[[]string]{"iv": {hotelID}},
		Room:      invariant[[]string]{"iv": roomIDs},
		Arrival:   invariant[string]{"iv": booking.Arrival + "T00:00:00Z"},
		Departure: invariant[string]{"iv": booking.Departure + "T00:00:00Z"},
		Guests:    invariant[int]{"iv": guests},
		Message:   invariant[string]{"iv": string(message[:min(len(message), maxMessageLength)])},
		Language:  invariant[string]{"iv": site.Locale},
	}, nil)

	return err
}
