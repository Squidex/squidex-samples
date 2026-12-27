package main

import (
	"context"
	"slices"
	"time"
)

// HotelDetails contains the content of the hotel page.
type HotelDetails struct {
	Hotel       Hotel
	Amenities   []Amenity
	Destination *Destination
	Offers      []Offer
	Reviews     []Review
	Rooms       []Room
}

type RoomDetails struct {
	Hotel  Hotel
	Room   Room
	Others []Room
}

func (a *App) getHotelDetails(ctx context.Context, site *Site, slug string) (*HotelDetails, error) {
	hotel, err := a.getHotel(ctx, site, slug)
	if err != nil {
		return nil, err
	}

	amenities, err := a.getAmenities(ctx, site)
	if err != nil {
		return nil, err
	}

	destinations, err := a.getDestinations(ctx, site)
	if err != nil {
		return nil, err
	}

	offers, err := a.getOffers(ctx, site, hotel.ID)
	if err != nil {
		return nil, err
	}

	reviews, err := a.getReviews(ctx, site, hotel.ID)
	if err != nil {
		return nil, err
	}

	rooms, err := a.getRooms(ctx, site, hotel.ID)
	if err != nil {
		return nil, err
	}

	result := &HotelDetails{Hotel: *hotel, Offers: offers, Reviews: reviews, Rooms: rooms}

	for _, amenity := range amenities {
		if slices.Contains(hotel.Data.Amenities, amenity.ID) {
			result.Amenities = append(result.Amenities, amenity)
		}
	}

	index := slices.IndexFunc(destinations, func(x Destination) bool { return slices.Contains(hotel.Data.Destination, x.ID) })
	if index >= 0 {
		result.Destination = &destinations[index]
	}

	return result, nil
}

func (a *App) getRoomDetails(ctx context.Context, site *Site, hotelSlug, roomSlug string) (*RoomDetails, error) {
	hotel, err := a.getHotel(ctx, site, hotelSlug)
	if err != nil {
		return nil, err
	}

	// Search only in the rooms of this hotel, because the address could contain the room of another hotel.
	rooms, err := a.getRooms(ctx, site, hotel.ID)
	if err != nil {
		return nil, err
	}

	index := slices.IndexFunc(rooms, func(x Room) bool { return x.Data.Slug == roomSlug })
	if index < 0 {
		return nil, errNotFound
	}

	return &RoomDetails{*hotel, rooms[index], slices.Concat(rooms[:index], rooms[index+1:])}, nil
}

func (a *App) getAmenities(ctx context.Context, site *Site) ([]Amenity, error) {
	return queryContents[AmenityData](ctx, a.client, site, "amenities", map[string]any{
		"sort": []any{sort("data.slug.iv", "ascending")},
	})
}

// Returns only the offers that are valid today, for all hotels if the ID is empty.
func (a *App) getOffers(ctx context.Context, site *Site, hotelID string) ([]Offer, error) {
	today := time.Now().UTC().Format(time.DateOnly) + "T00:00:00Z"

	filters := []any{
		filter("data.validFrom.iv", "le", today),
		map[string]any{"or": []any{
			map[string]any{"path": "data.validTo.iv", "op": "empty"},
			filter("data.validTo.iv", "ge", today),
		}},
	}

	if hotelID != "" {
		filters = append(filters, filter("data.hotels.iv", "eq", hotelID))
	}

	return queryContents[OfferData](ctx, a.client, site, "offers", map[string]any{
		"filter": map[string]any{"and": filters},
		"sort":   []any{sort("data.discount.iv", "descending")},
	})
}

// Visitors create reviews as drafts, so only the published ones are returned.
func (a *App) getReviews(ctx context.Context, site *Site, hotelID string) ([]Review, error) {
	return queryContents[ReviewData](ctx, a.client, site, "reviews", map[string]any{
		"filter": map[string]any{"and": []any{filter("data.hotel.iv", "eq", hotelID)}},
		"sort":   []any{sort("created", "descending")},
	})
}

// Returns the rooms of all hotels if the ID is empty.
func (a *App) getRooms(ctx context.Context, site *Site, hotelID string) ([]Room, error) {
	filters := []any{}

	if hotelID != "" {
		filters = append(filters, filter("data.hotel.iv", "eq", hotelID))
	}

	return queryContents[RoomData](ctx, a.client, site, "rooms", map[string]any{
		"filter": map[string]any{"and": filters},
		"sort":   []any{sort("data.price.iv", "ascending")},
	})
}

func (s OfferListSection) HotelsOf(offer Offer) []HotelCard {
	result := []HotelCard{}

	for _, hotel := range s.Hotels {
		if slices.Contains(offer.Data.Hotels, hotel.ID) {
			result = append(result, hotel)
		}
	}

	return result
}
