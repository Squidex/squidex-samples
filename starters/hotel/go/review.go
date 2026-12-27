package main

import (
	"context"
	"math"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	squidex "github.com/squidex/sdk-go"
)

const (
	maxRating       = 5
	maxReviewLength = 1000
	minReviewLength = 10
)

// The same rule is part of the script in Squidex.
var reviewLink = regexp.MustCompile(`(?i)https?:|www\.`)

type NewReview struct {
	Name   string
	Rating string
	Text   string
	// People do not see this field, so only bots fill it.
	Website string
}

type ReviewForm struct {
	Review    NewReview
	Errors    map[string]bool
	HasFailed bool
	IsSent    bool
}

type ReviewList struct {
	Reviews []Review
	Form    ReviewForm
}

// Rating is the average of all published reviews.
type Rating struct {
	Average float64
	Count   int
}

// Stars has no label if the rating is also shown as text.
type Stars struct {
	Value int
	Label string
}

type reviewData struct {
	Name   invariant[string]   `json:"name"`
	Hotel  invariant[[]string] `json:"hotel"`
	Rating invariant[int]      `json:"rating"`
	Text   invariant[string]   `json:"text"`
}

func parseReview(r *http.Request) NewReview {
	return NewReview{
		Name:    strings.TrimSpace(r.PostFormValue("name")),
		Rating:  r.PostFormValue("rating"),
		Text:    strings.TrimSpace(r.PostFormValue("text")),
		Website: r.PostFormValue("website"),
	}
}

func (f ReviewForm) IsOpen() bool {
	return f.IsSent || f.HasFailed || len(f.Errors) > 0
}

func (r NewReview) validate() map[string]bool {
	errors := map[string]bool{}

	if r.Name == "" || utf8.RuneCountInString(r.Name) > maxNameLength {
		errors["name"] = true
	}

	rating, err := strconv.Atoi(r.Rating)
	if err != nil || rating < 1 || rating > maxRating {
		errors["rating"] = true
	}

	length := utf8.RuneCountInString(r.Text)
	if length < minReviewLength || length > maxReviewLength || reviewLink.MatchString(r.Text) {
		errors["text"] = true
	}

	return errors
}

// The review is a draft until an editor publishes it.
func (a *App) createReview(ctx context.Context, hotelID string, review NewReview) error {
	// Pretend that everything is fine, so that bots do not try again.
	if review.Website != "" {
		return nil
	}

	rating, err := strconv.Atoi(review.Rating)
	if err != nil {
		return err
	}

	_, err = squidex.ContentsOf[reviewData](a.client, "reviews").Create(ctx, reviewData{
		Name:   invariant[string]{"iv": review.Name},
		Hotel:  invariant[[]string]{"iv": {hotelID}},
		Rating: invariant[int]{"iv": rating},
		Text:   invariant[string]{"iv": review.Text},
	}, nil)

	return err
}

func (l ReviewList) Rating() Rating {
	return getRating(l.Reviews)
}

func (d *HotelDetails) Rating() Rating {
	return getRating(d.Reviews)
}

func getRating(reviews []Review) Rating {
	if len(reviews) == 0 {
		return Rating{}
	}

	sum := 0
	for _, review := range reviews {
		sum += review.Data.Rating
	}

	return Rating{float64(sum) / float64(len(reviews)), len(reviews)}
}

func (r Rating) Stars() Stars {
	return Stars{Value: int(math.Round(r.Average))}
}
