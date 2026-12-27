package main

import (
	"cmp"
	"errors"
	"io/fs"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/joho/godotenv"
	squidex "github.com/squidex/sdk-go"
)

func main() {
	if err := godotenv.Load(); err != nil && !errors.Is(err, fs.ErrNotExist) {
		log.Fatal(err)
	}

	options := squidex.Options{
		AppName:      os.Getenv("SQUIDEX_APP_NAME"),
		ClientID:     os.Getenv("SQUIDEX_CLIENT_ID"),
		ClientSecret: os.Getenv("SQUIDEX_CLIENT_SECRET"),
		HTTPClient:   &http.Client{Timeout: 30 * time.Second},
		URL:          strings.TrimRight(cmp.Or(os.Getenv("SQUIDEX_URL"), "https://cloud.squidex.io"), "/"),
	}

	client, err := squidex.NewClient(options)
	if err != nil {
		log.Fatal(err)
	}

	port := cmp.Or(os.Getenv("PORT"), "3000")
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           newWebsite(client, options.URL, options.AppName),
		ReadHeaderTimeout: 10 * time.Second,
	}

	log.Printf("The website runs at http://localhost:%s", port)
	log.Fatal(server.ListenAndServe())
}
