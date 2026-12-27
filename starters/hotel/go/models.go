package main

import "time"

type HotelData struct {
	Name        string   `json:"name"`
	Slug        string   `json:"slug"`
	Place       string   `json:"place"`
	Summary     string   `json:"summary"`
	Description string   `json:"description"`
	Photos      []string `json:"photos"`
	PriceFrom   float64  `json:"priceFrom"`
	// The IDs of the contents.
	Amenities   []string  `json:"amenities"`
	Destination []string  `json:"destination"`
	Location    *Location `json:"location"`
}

type Location struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type RoomData struct {
	Name        string   `json:"name"`
	Slug        string   `json:"slug"`
	Hotel       []string `json:"hotel"`
	Description string   `json:"description"`
	Photos      []string `json:"photos"`
	Size        float64  `json:"size"`
	Guests      int      `json:"guests"`
	Price       float64  `json:"price"`
}

type AmenityData struct {
	Name string `json:"name"`
	Slug string `json:"slug"`
}

type DestinationData struct {
	Name    string   `json:"name"`
	Slug    string   `json:"slug"`
	Summary string   `json:"summary"`
	Parent  []string `json:"parent"`
}

type OfferData struct {
	Title    string     `json:"title"`
	Text     string     `json:"text"`
	Discount float64    `json:"discount"`
	ValidTo  *time.Time `json:"validTo"`
	Hotels   []string   `json:"hotels"`
}

type ReviewData struct {
	Name   string `json:"name"`
	Rating int    `json:"rating"`
	Text   string `json:"text"`
}

type Settings struct {
	Name    string   `json:"name"`
	Logo    []string `json:"logo"`
	Footer  string   `json:"footer"`
	Email   string   `json:"email"`
	Phone   string   `json:"phone"`
	Address string   `json:"address"`
	Links   []struct {
		Label string `json:"label"`
		URL   string `json:"url"`
	} `json:"links"`
}

type PostData struct {
	Title     string    `json:"title"`
	Slug      string    `json:"slug"`
	Summary   string    `json:"summary"`
	Category  string    `json:"category"`
	Cover     []string  `json:"cover"`
	Published time.Time `json:"published"`
}

type MenuItem struct {
	Title string `json:"title"`
	Slug  string `json:"slug"`
}

type Content[T any] struct {
	ID        string
	EditToken string
	Data      T
}

type (
	Amenity     = Content[AmenityData]
	Destination = Content[DestinationData]
	Hotel       = Content[HotelData]
	Offer       = Content[OfferData]
	Review      = Content[ReviewData]
	Room        = Content[RoomData]
)

func (h HotelData) OtherPhotos() []string {
	return h.Photos[min(1, len(h.Photos)):]
}

func (h HotelData) Text() TextSection {
	return TextSection{HTML: h.Description}
}

func (r RoomData) OtherPhotos() []string {
	return r.Photos[min(1, len(r.Photos)):]
}

func (r RoomData) Text() TextSection {
	return TextSection{HTML: r.Description}
}

type HotelCard struct {
	ID        string
	EditToken string
	Name      string
	Slug      string
	Place     string
	Summary   string
	Photo     string
	PriceFrom float64
}

type PostCard struct {
	ID        string
	EditToken string
	Title     string
	Slug      string
	Summary   string
	Category  string
	Cover     string
	Published time.Time
}

type PostDetails struct {
	Post    PostCard
	Author  Author
	Body    []Section
	Related []PostCard
}

type Author struct {
	Name string `json:"name"`
	Role string `json:"role"`
}

type PageDetails struct {
	EditToken   string
	Title       string
	Description string
	Sections    []Section
}

// Section is a component of a page or post. The type defines the template and the model.
type Section struct {
	Type  string
	Model any
}

type GallerySection struct {
	Images  []string
	Caption string
}

type HeroSection struct {
	Title    string
	Text     string
	Image    string
	LinkText string
	LinkURL  string
	// The first section of a page contains the title of the page.
	IsFirst bool
}

type HotelListSection struct {
	Title  string
	Hotels []HotelCard
}

type LatestPostsSection struct {
	Title string
	Posts []PostCard
}

type OfferListSection struct {
	Title  string
	Offers []Offer
	// Only used in the list for all hotels.
	Hotels []HotelCard
}

type PhotoNotesSection struct {
	Title  string
	Image  string
	Anchor string
	Notes  []PhotoNote
}

type PhotoNote struct {
	X     float64
	Y     float64
	Title string
	Text  string
	Hotel *HotelCard
}

type QuoteSection struct {
	Text   string
	Source string
}

type TextSection struct {
	HTML   string
	Hotels []HotelCard
}
