package main

import (
	"embed"
	"encoding/json"
	"maps"
	"slices"
	"strings"
)

//go:embed texts
var textFiles embed.FS

var texts = loadTexts()

type TextOption struct {
	Key  string
	Text string
}

func loadTexts() map[string]map[string]string {
	result := map[string]map[string]string{}

	for _, locale := range locales {
		data, err := textFiles.ReadFile("texts/" + locale + ".json")
		if err != nil {
			panic(err)
		}

		values := map[string]string{}
		if err := json.Unmarshal(data, &values); err != nil {
			panic(err)
		}

		result[locale] = values
	}

	return result
}

func getTextGroup(locale, name string) []TextOption {
	result := []TextOption{}

	for _, key := range slices.Sorted(maps.Keys(texts[locale])) {
		if option, ok := strings.CutPrefix(key, name+"."); ok {
			result = append(result, TextOption{option, texts[locale][key]})
		}
	}

	return result
}

func hasText(key string) bool {
	_, ok := texts["en"][key]
	return ok
}
