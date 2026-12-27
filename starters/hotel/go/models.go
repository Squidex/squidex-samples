package main

import "time"

type HotelData struct {
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Place       string    `json:"place"`
	Summary     string    `json:"summary"`
	Description string    `json:"description"`
	Photos      []string  `json:"photos"`
	PriceFrom   float64   `json:"priceFrom"`
	Amenities   []string  `json:"amenities"`
	Location    *Location `json:"location"`
	Rooms       []Room    `json:"rooms"`
}

type Location struct {
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

type Room struct {
	NameEN string  `json:"nameEn"`
	NameDE string  `json:"nameDe"`
	Size   float64 `json:"size"`
	Guests int     `json:"guests"`
	Price  float64 `json:"price"`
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

type Hotel struct {
	ID        string
	EditToken string
	HotelData
}

func (h *Hotel) OtherPhotos() []string {
	return h.Photos[min(1, len(h.Photos)):]
}

func (h *Hotel) Text() TextSection {
	return TextSection{HTML: h.Description}
}

func (r Room) Name(locale string) string {
	if locale == "de" && r.NameDE != "" {
		return r.NameDE
	}

	return r.NameEN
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
