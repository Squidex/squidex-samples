package main

import (
	"context"
	"errors"

	squidex "github.com/squidex/sdk-go"
)

const postsPerPage = 4

type PostsQuery struct {
	Category string
	Exclude  string
	Search   string
	Page     int
	Take     int
}

func (a *App) getHotels(ctx context.Context, site *Site, amenityID string, maxPrice float64) ([]HotelCard, error) {
	filters := []any{}

	if amenityID != "" {
		filters = append(filters, filter("data.amenities.iv", "eq", amenityID))
	}

	if maxPrice > 0 {
		filters = append(filters, filter("data.priceFrom.iv", "le", maxPrice))
	}

	return a.queryHotels(ctx, site, squidex.QueryDto{Q: map[string]any{
		"filter": map[string]any{"and": filters},
		"sort":   []any{sort("data.name.iv", "ascending")},
	}})
}

func (a *App) getHotelsByID(ctx context.Context, site *Site, ids []string) ([]HotelCard, error) {
	if len(ids) == 0 {
		return nil, nil
	}

	return a.queryHotels(ctx, site, squidex.QueryDto{Ids: ids})
}

func (a *App) queryHotels(ctx context.Context, site *Site, query squidex.QueryDto) ([]HotelCard, error) {
	hotels, err := squidex.ContentsOf[HotelData](a.client, "hotels").Query(ctx, query, site.queryOptions())
	if err != nil {
		return nil, err
	}

	result := []HotelCard{}
	for _, hotel := range hotels.Items {
		data := hotel.Data

		result = append(result, HotelCard{
			ID:        hotel.Id,
			EditToken: site.editToken(hotel.EditToken),
			Name:      data.Name,
			Slug:      data.Slug,
			Place:     data.Place,
			Summary:   data.Summary,
			Photo:     first(data.Photos),
			PriceFrom: data.PriceFrom,
		})
	}

	return result, nil
}

func (a *App) getHotel(ctx context.Context, site *Site, slug string) (*Hotel, error) {
	hotels, err := queryContents[HotelData](ctx, a.client, site, "hotels", map[string]any{
		"filter": map[string]any{"and": []any{filter("data.slug.iv", "eq", slug)}},
		"take":   1,
	})
	if err != nil {
		return nil, err
	}

	if len(hotels) == 0 {
		return nil, errNotFound
	}

	return &hotels[0], nil
}

func (a *App) getDestinations(ctx context.Context, site *Site) ([]Destination, error) {
	return queryContents[DestinationData](ctx, a.client, site, "destinations", map[string]any{
		"sort": []any{sort("data.slug.iv", "ascending")},
	})
}

// The schema is a singleton, so there is always exactly one content.
func (a *App) getSettings(ctx context.Context, site *Site) (*Settings, error) {
	settings, err := queryContents[Settings](ctx, a.client, site, "settings", map[string]any{"take": 1})
	if err != nil {
		return nil, err
	}

	if len(settings) == 0 {
		return nil, errors.New("the app has no settings")
	}

	return &settings[0].Data, nil
}

// Returns the posts of the page and the total number of posts.
func (a *App) getPosts(ctx context.Context, site *Site, options PostsQuery) ([]PostCard, int64, error) {
	filters := []any{}

	if options.Category != "" {
		filters = append(filters, filter("data.category.iv", "eq", options.Category))
	}

	if options.Exclude != "" {
		filters = append(filters, filter("id", "ne", options.Exclude))
	}

	query := map[string]any{
		"filter": map[string]any{"and": filters},
		"sort":   []any{sort("data.published.iv", "descending")},
		"skip":   max(options.Page-1, 0) * options.Take,
		"take":   options.Take,
	}

	if options.Search != "" {
		query["fullText"] = options.Search
	}

	posts, err := squidex.ContentsOf[PostData](a.client, "posts").Query(ctx, squidex.QueryDto{Q: query}, site.queryOptions())
	if err != nil {
		return nil, 0, err
	}

	result := []PostCard{}
	for _, post := range posts.Items {
		data := post.Data

		result = append(result, PostCard{
			ID:        post.Id,
			EditToken: site.editToken(post.EditToken),
			Title:     data.Title,
			Slug:      data.Slug,
			Summary:   data.Summary,
			Category:  data.Category,
			Cover:     first(data.Cover),
			Published: data.Published,
		})
	}

	return result, posts.Total, nil
}

func (a *App) getMenu(ctx context.Context, site *Site) ([]MenuItem, error) {
	return a.queryPages(ctx, site, map[string]any{
		"filter": map[string]any{"and": []any{filter("data.showInMenu.iv", "eq", true)}},
	})
}

func (a *App) getPages(ctx context.Context, site *Site) ([]MenuItem, error) {
	return a.queryPages(ctx, site, map[string]any{
		"sort": []any{sort("data.slug.iv", "ascending")},
	})
}

func (a *App) queryPages(ctx context.Context, site *Site, query any) ([]MenuItem, error) {
	pages, err := queryContents[MenuItem](ctx, a.client, site, "pages", query)
	if err != nil {
		return nil, err
	}

	result := []MenuItem{}
	for _, page := range pages {
		result = append(result, page.Data)
	}

	return result, nil
}

func queryContents[T any](ctx context.Context, client *squidex.Client, site *Site, schema string, query any) ([]Content[T], error) {
	contents, err := squidex.ContentsOf[T](client, schema).Query(ctx, squidex.QueryDto{Q: query}, site.queryOptions())
	if err != nil {
		return nil, err
	}

	result := []Content[T]{}
	for _, content := range contents.Items {
		result = append(result, Content[T]{content.Id, site.editToken(content.EditToken), content.Data})
	}

	return result, nil
}

func (s *Site) queryOptions() *squidex.ContentsGetContentsPostOptions {
	return &squidex.ContentsGetContentsPostOptions{
		// Returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
		Flatten:     squidex.Ptr(true),
		Languages:   &s.Locale,
		Unpublished: s.unpublished(),
	}
}

func (s *Site) unpublished() *bool {
	// Squidex also returns drafts when the value is false.
	if !s.IsPreview {
		return nil
	}

	return squidex.Ptr(true)
}

func (s *Site) editToken(token *string) string {
	if !s.IsPreview || token == nil {
		return ""
	}

	return *token
}

func filter(path, op string, value any) map[string]any {
	return map[string]any{"path": path, "op": op, "value": value}
}

func sort(path, order string) map[string]any {
	return map[string]any{"path": path, "order": order}
}

func first(ids []string) string {
	if len(ids) == 0 {
		return ""
	}

	return ids[0]
}
