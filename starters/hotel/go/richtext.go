package main

import (
	"html/template"
	"regexp"
	"slices"
	"strings"

	"github.com/microcosm-cc/bluemonday"
	"golang.org/x/net/html"
	"golang.org/x/net/html/atom"
)

// Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
var contentLink = regexp.MustCompile(`(?:^contents?:|/api/content/[^/]+/[^/]+/)([\w-]+)/?$`)

var sanitizer = bluemonday.UGCPolicy().RequireNoFollowOnLinks(false)

// TextPart is either HTML or a hotel.
type TextPart struct {
	HTML  template.HTML
	Hotel *HotelCard
}

// Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card.
func getTextParts(site *Site, section TextSection) ([]TextPart, error) {
	nodes, err := html.ParseFragment(strings.NewReader(section.HTML), &html.Node{Type: html.ElementNode, Data: "body", DataAtom: atom.Body})
	if err != nil {
		return nil, err
	}

	body := &html.Node{Type: html.ElementNode, Data: "body", DataAtom: atom.Body}
	for _, node := range nodes {
		body.AppendChild(node)
	}

	replaceLinks(site, body, section.Hotels)

	parts := []TextPart{}
	text := &strings.Builder{}

	addText := func() {
		clean := sanitizer.Sanitize(text.String())
		if strings.TrimSpace(clean) != "" {
			parts = append(parts, TextPart{HTML: template.HTML(clean)})
		}

		text.Reset()
	}

	for node := range body.ChildNodes() {
		if hotel := findSingleHotel(site, node, section.Hotels); hotel != nil {
			addText()
			parts = append(parts, TextPart{Hotel: hotel})
		} else if err := html.Render(text, node); err != nil {
			return nil, err
		}
	}

	addText()

	return parts, nil
}

func replaceLinks(site *Site, body *html.Node, hotels []HotelCard) {
	// Create a list first, because the loop changes the document.
	for _, link := range slices.Collect(body.Descendants()) {
		if link.DataAtom != atom.A {
			continue
		}

		index := slices.IndexFunc(link.Attr, func(x html.Attribute) bool { return x.Key == "href" })
		if index < 0 {
			continue
		}

		match := contentLink.FindStringSubmatch(link.Attr[index].Val)
		if match == nil {
			continue
		}

		if hotel := findHotel(hotels, match[1]); hotel != nil {
			link.Attr[index].Val = getHotelURL(site, *hotel)
			continue
		}

		// Keep only the text if the hotel is not published.
		for _, child := range slices.Collect(link.ChildNodes()) {
			link.RemoveChild(child)
			link.Parent.InsertBefore(child, link)
		}
		link.Parent.RemoveChild(link)
	}
}

func findSingleHotel(site *Site, node *html.Node, hotels []HotelCard) *HotelCard {
	if node.DataAtom != atom.P {
		return nil
	}

	var link *html.Node
	for child := range node.ChildNodes() {
		if child.DataAtom == atom.A && link == nil {
			link = child
		} else if child.Type != html.TextNode || strings.TrimSpace(child.Data) != "" {
			return nil
		}
	}

	if link == nil {
		return nil
	}

	index := slices.IndexFunc(hotels, func(x HotelCard) bool {
		return slices.Contains(link.Attr, html.Attribute{Key: "href", Val: getHotelURL(site, x)})
	})
	if index < 0 {
		return nil
	}

	return &hotels[index]
}

func getHotelURL(site *Site, hotel HotelCard) string {
	return "/" + site.Locale + "/hotels/" + hotel.Slug
}
