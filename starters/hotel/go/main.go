package main

import (
	"errors"
	"io/fs"
	"log"
	"net/http"
	"time"

	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil && !errors.Is(err, fs.ErrNotExist) {
		log.Fatal(err)
	}

	config := loadConfig()

	app, err := newApp(config)
	if err != nil {
		log.Fatal(err)
	}

	server := &http.Server{
		Addr:              ":" + config.Port,
		Handler:           app.routes(),
		ReadHeaderTimeout: 10 * time.Second,
	}

	log.Printf("The website runs at http://localhost:%s", config.Port)
	log.Fatal(server.ListenAndServe())
}
