package main

import (
	"context"
	"slices"
)

const defaultPostsCount = 3

func (a *App) toSections(ctx context.Context, site *Site, sources []graphSection) ([]Section, error) {
	sections := []Section{}

	for _, source := range sources {
		model, err := a.toSection(ctx, site, source, len(sections) == 0)
		if err != nil {
			return nil, err
		}

		// The schema can get new components before the website supports them.
		if model != nil {
			sections = append(sections, Section{source.Type, model})
		}
	}

	return sections, nil
}

func (a *App) toSection(ctx context.Context, site *Site, source graphSection, isFirst bool) (any, error) {
	switch source.Type {
	case "GalleryComponent":
		return GallerySection{toIDs(source.Images), source.Caption}, nil
	case "HeroComponent":
		return HeroSection{
			Title:    source.Title,
			Text:     source.Intro,
			Image:    first(toIDs(source.Image)),
			LinkText: source.LinkText,
			LinkURL:  site.localLink(source.LinkURL),
			IsFirst:  isFirst,
		}, nil
	case "HotelListComponent":
		return HotelListSection{source.Title, toHotelCards(source.Hotels)}, nil
	case "LatestPostsComponent":
		count := source.Count
		if count == 0 {
			count = defaultPostsCount
		}

		posts, _, err := a.getPosts(ctx, site, PostsQuery{Take: count})
		return LatestPostsSection{source.Title, posts}, err
	case "OfferListComponent":
		return a.toOfferList(ctx, site, source)
	case "PhotoNotesComponent":
		return a.toPhotoNotes(ctx, site, source)
	case "QuoteComponent":
		return QuoteSection{source.Quote, source.Source}, nil
	case "TextComponent":
		return TextSection{source.Content.Text, toHotelCards(source.Content.Contents)}, nil
	default:
		return nil, nil
	}
}

func (a *App) toOfferList(ctx context.Context, site *Site, source graphSection) (any, error) {
	offers, err := a.getOffers(ctx, site, "")
	if err != nil || len(offers) == 0 {
		return nil, err
	}

	ids := []string{}
	for _, offer := range offers {
		ids = append(ids, offer.Data.Hotels...)
	}

	hotels, err := a.getHotelsByID(ctx, site, slices.Compact(slices.Sorted(slices.Values(ids))))
	return OfferListSection{source.Title, offers, hotels}, err
}

func (a *App) toPhotoNotes(ctx context.Context, site *Site, source graphSection) (any, error) {
	ids := []string{}
	for _, note := range source.Photo.Notes {
		if note.Hotel.ID != "" && !slices.Contains(ids, note.Hotel.ID) {
			ids = append(ids, note.Hotel.ID)
		}
	}

	// References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
	hotels, err := a.getHotelsByID(ctx, site, ids)
	if err != nil {
		return nil, err
	}

	image := source.Photo.Image
	result := PhotoNotesSection{Title: source.Title, Image: image, Anchor: "note-" + image[:min(8, len(image))]}

	for _, note := range source.Photo.Notes {
		result.Notes = append(result.Notes, PhotoNote{note.X, note.Y, note.Title, note.Text, findHotel(hotels, note.Hotel.ID)})
	}

	return result, nil
}

func findHotel(hotels []HotelCard, id string) *HotelCard {
	index := slices.IndexFunc(hotels, func(x HotelCard) bool { return x.ID == id })
	if index < 0 {
		return nil
	}

	return &hotels[index]
}

func toHotelCards(sources []graphContent[graphHotel]) []HotelCard {
	result := []HotelCard{}

	for _, source := range sources {
		data := source.Data

		result = append(result, HotelCard{
			ID:        source.ID,
			EditToken: source.EditToken,
			Name:      data.Name,
			Slug:      data.Slug,
			Place:     data.Place,
			Summary:   data.Summary,
			Photo:     first(toIDs(data.Photos)),
			PriceFrom: data.PriceFrom,
		})
	}

	return result
}

func toPostCard(source graphContent[graphPost]) PostCard {
	data := source.Data

	return PostCard{
		ID:        source.ID,
		EditToken: source.EditToken,
		Title:     data.Title,
		Slug:      data.Slug,
		Summary:   data.Summary,
		Category:  data.Category,
		Cover:     first(toIDs(data.Cover)),
		Published: data.Published,
	}
}

func toIDs(assets []graphAsset) []string {
	result := []string{}
	for _, asset := range assets {
		result = append(result, asset.ID)
	}

	return result
}

func (s *Site) localLink(url string) string {
	if len(url) > 0 && url[0] == '/' {
		return "/" + s.Locale + url
	}

	return url
}
