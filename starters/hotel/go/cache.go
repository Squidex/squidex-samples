package main

import (
	"bytes"
	"maps"
	"net/http"
	"slices"
	"sync"
	"time"
)

const (
	// Load changes at least once per minute, or earlier when Squidex calls /api/revalidate.
	cacheDuration = time.Minute
	cacheMaxSize  = 1000
)

type Cache struct {
	entries map[string]*cacheEntry
	lock    sync.Mutex
	version int
}

type cacheEntry struct {
	body    bytes.Buffer
	expires time.Time
	header  http.Header
	schemas []string
	status  int
}

func (e *cacheEntry) Header() http.Header            { return e.header }
func (e *cacheEntry) Write(data []byte) (int, error) { return e.body.Write(data) }
func (e *cacheEntry) WriteHeader(status int)         { e.status = status }

func newCache() *Cache {
	return &Cache{entries: map[string]*cacheEntry{}}
}

func (c *Cache) handle(next http.HandlerFunc, isPreview func(r *http.Request) bool, schemas []string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Drafts must never be stored in the cache or replaced by cached pages.
		if isPreview(r) {
			w.Header().Set("Cache-Control", "no-store")
			next(w, r)
			return
		}

		locale, _ := r.Context().Value(localeKey{}).(string)
		key := locale + r.URL.String()

		entry, version := c.get(key)
		if entry == nil {
			entry = &cacheEntry{expires: time.Now().Add(cacheDuration), header: http.Header{}, schemas: schemas, status: http.StatusOK}
			next(entry, r)
			c.set(key, entry, version)
		}

		maps.Copy(w.Header(), entry.header)
		w.WriteHeader(entry.status)
		w.Write(entry.body.Bytes())
	}
}

// Deletes all pages that use the schema.
func (c *Cache) remove(schema string) {
	c.lock.Lock()
	defer c.lock.Unlock()

	c.version++
	maps.DeleteFunc(c.entries, func(_ string, entry *cacheEntry) bool {
		return slices.Contains(entry.schemas, schema)
	})
}

func (c *Cache) get(key string) (*cacheEntry, int) {
	c.lock.Lock()
	defer c.lock.Unlock()

	entry := c.entries[key]
	if entry != nil && time.Now().After(entry.expires) {
		entry = nil
	}

	return entry, c.version
}

func (c *Cache) set(key string, entry *cacheEntry, version int) {
	if entry.status != http.StatusOK {
		return
	}

	c.lock.Lock()
	defer c.lock.Unlock()

	// The content has been changed while the page was rendered.
	if c.version != version {
		return
	}

	if len(c.entries) >= cacheMaxSize {
		clear(c.entries)
	}

	c.entries[key] = entry
}
