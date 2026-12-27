package main

import (
	"context"
	"net/http"
	"slices"
)

// The tree has three levels: continents, countries and places. One query returns the levels above and below a destination.
const destinationQuery = `
query DestinationBySlug($filter: String!, $preview: Boolean!) {
	items: queryDestinationsContents(filter: $filter, top: 1) {
		editToken @include(if: $preview)
		flatData {
			name slug summary
			photo { id }
			parent { id flatData { name slug parent { id flatData { name slug } } } }
		}
		referencingHotelsContents { ...HotelCard }
		referencingPostsContents { ...PostCard }
		referencingDestinationsContents(orderby: "data/slug/iv") {
			...ChildDestination
			referencingDestinationsContents(orderby: "data/slug/iv") { ...ChildDestination }
		}
	}
}
fragment ChildDestination on Destinations {
	flatData { name slug }
	referencingHotelsContents { ...HotelCard }
	referencingPostsContents { ...PostCard }
}
fragment PostCard on Posts {
	id
	editToken @include(if: $preview)
	flatData { title slug summary category published cover { id } }
}` + hotelFragment

type graphDestination struct {
	EditToken    string                     `json:"editToken"`
	Data         graphDestinationData       `json:"flatData"`
	Hotels       []graphContent[graphHotel] `json:"referencingHotelsContents"`
	Posts        []graphContent[graphPost]  `json:"referencingPostsContents"`
	Destinations []graphDestination         `json:"referencingDestinationsContents"`
}

type graphDestinationData struct {
	Name    string                               `json:"name"`
	Slug    string                               `json:"slug"`
	Summary string                               `json:"summary"`
	Photo   []graphAsset                         `json:"photo"`
	Parent  []graphContent[graphDestinationData] `json:"parent"`
}

type DestinationDetails struct {
	EditToken string
	Name      string
	Summary   string
	Photo     string
	// From the continent down to the parent of this destination.
	Path     []DestinationLink
	Children []DestinationLink
	Hotels   []HotelCard
	Posts    []PostCard
}

type DestinationLink struct {
	Name string
	Slug string
}

// DestinationNode is a destination with everything below it.
type DestinationNode struct {
	Destination
	Children []DestinationNode
}

func (a *App) getDestination(ctx context.Context, site *Site, slug string) (*DestinationDetails, error) {
	source, err := queryGraphQL[graphDestination](ctx, a.client, site, destinationQuery, slug)
	if err != nil {
		return nil, err
	}

	data := source.Data
	result := &DestinationDetails{
		EditToken: source.EditToken,
		Name:      data.Name,
		Summary:   data.Summary,
		Photo:     first(toIDs(data.Photo)),
	}

	for parents := data.Parent; len(parents) > 0; parents = parents[0].Data.Parent {
		result.Path = append(result.Path, DestinationLink{parents[0].Data.Name, parents[0].Data.Slug})
	}
	slices.Reverse(result.Path)

	for _, child := range source.Destinations {
		result.Children = append(result.Children, DestinationLink{child.Data.Name, child.Data.Slug})
	}

	result.addContents(*source)
	slices.SortStableFunc(result.Posts, func(x, y PostCard) int { return y.Published.Compare(x.Published) })

	return result, nil
}

// The hotels and posts of the lower levels also belong to a destination.
func (d *DestinationDetails) addContents(source graphDestination) {
	d.Hotels = append(d.Hotels, toHotelCards(source.Hotels)...)

	for _, post := range source.Posts {
		d.Posts = append(d.Posts, toPostCard(post))
	}

	for _, child := range source.Destinations {
		d.addContents(child)
	}
}

func toDestinationTree(destinations []Destination, parentID string) []DestinationNode {
	result := []DestinationNode{}

	for _, destination := range destinations {
		if first(destination.Data.Parent) == parentID {
			result = append(result, DestinationNode{destination, toDestinationTree(destinations, destination.ID)})
		}
	}

	return result
}

func (a *App) showDestinations(w http.ResponseWriter, r *http.Request, site *Site) error {
	destinations, err := a.getDestinations(r.Context(), site)
	if err != nil {
		return err
	}

	return a.render(w, r, "destinations", Page{
		Site:        site,
		Title:       site.Text("destinations.title"),
		Description: site.Text("destinations.intro"),
		Model:       toDestinationTree(destinations, ""),
	})
}

func (a *App) showDestination(w http.ResponseWriter, r *http.Request, site *Site) error {
	destination, err := a.getDestination(r.Context(), site, r.PathValue("slug"))
	if err != nil {
		return err
	}

	url := "/" + site.Locale + "/destinations"
	links := []Breadcrumb{{site.Text("destinations.title"), url}}

	for _, parent := range destination.Path {
		links = append(links, Breadcrumb{parent.Name, url + "/" + parent.Slug})
	}

	return a.render(w, r, "destination", Page{
		Site:        site,
		Title:       destination.Name,
		Description: destination.Summary,
		Image:       destination.Photo,
		Breadcrumbs: links,
		Model:       destination,
	})
}
