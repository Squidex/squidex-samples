package main

import (
	"cmp"
	"os"
	"strings"
)

type Config struct {
	AppName      string
	ClientID     string
	ClientSecret string
	SquidexURL   string

	SiteURL          string
	PreviewSecret    string
	RevalidateSecret string
	Port             string
}

func loadConfig() Config {
	return Config{
		AppName:      os.Getenv("SQUIDEX_APP_NAME"),
		ClientID:     os.Getenv("SQUIDEX_CLIENT_ID"),
		ClientSecret: os.Getenv("SQUIDEX_CLIENT_SECRET"),
		SquidexURL:   getURL("SQUIDEX_URL", "https://cloud.squidex.io"),

		SiteURL:          getURL("SITE_URL", "http://localhost:3000"),
		PreviewSecret:    cmp.Or(os.Getenv("PREVIEW_SECRET"), "preview"),
		RevalidateSecret: cmp.Or(os.Getenv("REVALIDATE_SECRET"), "revalidate"),
		Port:             cmp.Or(os.Getenv("PORT"), "3000"),
	}
}

func getURL(name, defaultValue string) string {
	return strings.TrimRight(cmp.Or(os.Getenv(name), defaultValue), "/")
}
