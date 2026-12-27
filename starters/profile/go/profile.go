package main

import (
	"context"
	"time"

	squidex "github.com/squidex/sdk-go"
	"golang.org/x/sync/errgroup"
)

type Profile struct {
	Basics       Basics
	Projects     []Project
	Experience   []Experience
	Skills       []Skill
	Education    []Education
	Publications []Publication
}

type Basics struct {
	FirstName    string   `json:"firstName"`
	LastName     string   `json:"lastName"`
	Profession   string   `json:"profession"`
	Summary      string   `json:"summary"`
	Image        []string `json:"image"`
	GithubLink   string   `json:"githubLink"`
	BlogLink     string   `json:"blogLink"`
	TwitterLink  string   `json:"twitterLink"`
	LinkedInLink string   `json:"linkedInLink"`
	EmailAddress string   `json:"emailAddress"`
	LegalTerms   string   `json:"legalTerms"`
}

type Project struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Image       []string `json:"image"`
	Label       string   `json:"label"`
	Link        string   `json:"link"`
}

type Experience struct {
	Position string     `json:"position"`
	Company  string     `json:"company"`
	Logo     []string   `json:"logo"`
	From     time.Time  `json:"from"`
	To       *time.Time `json:"to"`
}

type Education struct {
	Degree string     `json:"degree"`
	School string     `json:"school"`
	Logo   []string   `json:"logo"`
	From   time.Time  `json:"from"`
	To     *time.Time `json:"to"`
}

type Skill struct {
	Name       string `json:"name"`
	Experience string `json:"experience"`
}

type Publication struct {
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Cover       []string `json:"cover"`
	Link        string   `json:"link"`
}

func getProfile(ctx context.Context, client *squidex.Client) (*Profile, error) {
	profile := &Profile{}
	basics := []Basics{}

	group, ctx := errgroup.WithContext(ctx)
	group.Go(func() error { return load(ctx, client, "basics", "", "", &basics) })
	group.Go(func() error { return load(ctx, client, "projects", "data.year.iv", "descending", &profile.Projects) })
	group.Go(func() error {
		return load(ctx, client, "experience", "data.from.iv", "descending", &profile.Experience)
	})
	group.Go(func() error { return load(ctx, client, "skills", "data.name.iv", "ascending", &profile.Skills) })
	group.Go(func() error { return load(ctx, client, "education", "data.from.iv", "descending", &profile.Education) })
	group.Go(func() error { return load(ctx, client, "publications", "", "", &profile.Publications) })

	if err := group.Wait(); err != nil {
		return nil, err
	}

	if len(basics) > 0 {
		profile.Basics = basics[0]
	}

	return profile, nil
}

func load[T any](ctx context.Context, client *squidex.Client, schema, sortPath, sortOrder string, target *[]T) error {
	query := map[string]any{}
	if sortPath != "" {
		query["sort"] = []any{map[string]any{"path": sortPath, "order": sortOrder}}
	}

	// Flatten returns "name": "..." instead of "name": { "iv": "..." }.
	options := &squidex.ContentsGetContentsPostOptions{Flatten: squidex.Ptr(true)}

	contents, err := squidex.ContentsOf[T](client, schema).Query(ctx, squidex.QueryDto{Q: query}, options)
	if err != nil {
		return err
	}

	for _, content := range contents.Items {
		*target = append(*target, content.Data)
	}

	return nil
}
