package main

import (
	"context"
	"strings"
	"time"

	squidex "github.com/squidex/sdk-go"
)

// The aliases are required, because the field "text" has another type in the other components.
const sectionsFragment = `
	__typename
	... on GalleryComponent { caption images { id } }
	... on HotelListComponent { title hotels { ...HotelCard } }
	... on PhotoNotesComponent { title photo }
	... on QuoteComponent { quote: text source }
	... on TextComponent { content: text { text contents { ...HotelCard } } }`

const hotelFragment = `
fragment HotelCard on Hotels {
	id
	editToken @include(if: $preview)
	flatData { name slug place summary priceFrom photos { id } }
}`

const postQuery = `
query PostBySlug($filter: String!, $preview: Boolean!) {
	items: queryPostsContents(filter: $filter, top: 1) {
		id
		editToken @include(if: $preview)
		flatData {
			title summary category published
			cover { id }
			author { id flatData { name role } }
			body {` + sectionsFragment + ` }
		}
	}
}` + hotelFragment

const pageQuery = `
query PageBySlug($filter: String!, $preview: Boolean!) {
	items: queryPagesContents(filter: $filter, top: 1) {
		id
		editToken @include(if: $preview)
		flatData {
			title description
			sections {` + sectionsFragment + `
				... on HeroComponent { title intro: text image { id } linkText linkUrl }
				... on LatestPostsComponent { title count }
			}
		}
	}
}` + hotelFragment

type graphResult[T any] struct {
	Items []graphContent[T] `json:"items"`
}

type graphContent[T any] struct {
	ID        string `json:"id"`
	EditToken string `json:"editToken"`
	Data      T      `json:"flatData"`
}

type graphAsset struct {
	ID string `json:"id"`
}

type graphPage struct {
	Title       string         `json:"title"`
	Description string         `json:"description"`
	Sections    []graphSection `json:"sections"`
}

type graphPost struct {
	Title     string                 `json:"title"`
	Summary   string                 `json:"summary"`
	Category  string                 `json:"category"`
	Published time.Time              `json:"published"`
	Cover     []graphAsset           `json:"cover"`
	Author    []graphContent[Author] `json:"author"`
	Body      []graphSection         `json:"body"`
}

type graphHotel struct {
	Name      string       `json:"name"`
	Slug      string       `json:"slug"`
	Place     string       `json:"place"`
	Summary   string       `json:"summary"`
	PriceFrom float64      `json:"priceFrom"`
	Photos    []graphAsset `json:"photos"`
}

// Contains the fields of all components. The type defines which of them are used.
type graphSection struct {
	Type     string                     `json:"__typename"`
	Title    string                     `json:"title"`
	Caption  string                     `json:"caption"`
	Intro    string                     `json:"intro"`
	LinkText string                     `json:"linkText"`
	LinkURL  string                     `json:"linkUrl"`
	Quote    string                     `json:"quote"`
	Source   string                     `json:"source"`
	Count    int                        `json:"count"`
	Image    []graphAsset               `json:"image"`
	Images   []graphAsset               `json:"images"`
	Hotels   []graphContent[graphHotel] `json:"hotels"`
	Content  struct {
		Text     string                     `json:"text"`
		Contents []graphContent[graphHotel] `json:"contents"`
	} `json:"content"`
	Photo graphPhoto `json:"photo"`
}

// The structure is defined by static/editor/photo-notes.html.
type graphPhoto struct {
	Image string `json:"image"`
	Notes []struct {
		X     float64 `json:"x"`
		Y     float64 `json:"y"`
		Title string  `json:"title"`
		Text  string  `json:"text"`
		Hotel struct {
			ID string `json:"id"`
		} `json:"hotel"`
	} `json:"notes"`
}

// GraphQL returns a page or post with all hotels and authors in one request.
func (a *App) getPost(ctx context.Context, site *Site, slug string) (*PostDetails, error) {
	source, err := queryGraphQL[graphPost](ctx, a.client, site, postQuery, slug)
	if err != nil {
		return nil, err
	}

	data := source.Data

	related, _, err := a.getPosts(ctx, site, PostsQuery{Category: data.Category, Exclude: source.ID, Take: 2})
	if err != nil {
		return nil, err
	}

	body, err := a.toSections(ctx, site, data.Body)
	if err != nil {
		return nil, err
	}

	result := &PostDetails{Body: body, Related: related, Post: PostCard{
		ID:        source.ID,
		EditToken: source.EditToken,
		Title:     data.Title,
		Slug:      slug,
		Summary:   data.Summary,
		Category:  data.Category,
		Cover:     first(toIDs(data.Cover)),
		Published: data.Published,
	}}

	if len(data.Author) > 0 {
		result.Author = data.Author[0].Data
	}

	return result, nil
}

func (a *App) getPage(ctx context.Context, site *Site, slug string) (*PageDetails, error) {
	source, err := queryGraphQL[graphPage](ctx, a.client, site, pageQuery, slug)
	if err != nil {
		return nil, err
	}

	sections, err := a.toSections(ctx, site, source.Data.Sections)
	if err != nil {
		return nil, err
	}

	return &PageDetails{source.EditToken, source.Data.Title, source.Data.Description, sections}, nil
}

func queryGraphQL[T any](ctx context.Context, client *squidex.Client, site *Site, query, slug string) (*graphContent[T], error) {
	variables := map[string]any{
		// Double the quotes, because the slug comes from the address.
		"filter":  "data/slug/iv eq '" + strings.ReplaceAll(slug, "'", "''") + "'",
		"preview": site.IsPreview,
	}

	result, err := squidex.GraphQL[graphResult[T]](ctx, client, query, variables, &squidex.ContentsPostGraphQLOptions{
		Languages:   &site.Locale,
		Unpublished: site.unpublished(),
	})
	if err != nil {
		return nil, err
	}

	if len(result.Items) == 0 {
		return nil, errNotFound
	}

	return &result.Items[0], nil
}
