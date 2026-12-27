package squidex

import (
	"bytes"
	"context"
	"encoding/json"
)

// Content is a content item with typed data.
type Content[T any] struct {
	ContentDto

	Data T `json:"data"`
}

// ContentList is the result of a query.
type ContentList[T any] struct {
	Total int64        `json:"total"`
	Items []Content[T] `json:"items"`
}

// ContentClient reads and writes the content items of one schema. Create it with [ContentsOf].
type ContentClient[T any] struct {
	api    *ContentsAPI
	schema string
}

// ContentsOf creates a client for a schema. T describes the data of the content items.
func ContentsOf[T any](client *Client, schema string) *ContentClient[T] {
	return &ContentClient[T]{client.Contents, schema}
}

// Query returns the content items that match the query.
func (c *ContentClient[T]) Query(ctx context.Context, query QueryDto, options *ContentsGetContentsPostOptions) (*ContentList[T], error) {
	source, err := c.api.GetContentsPost(ctx, c.schema, query, options)
	if err != nil {
		return nil, err
	}

	result := &ContentList[T]{Total: source.Total, Items: make([]Content[T], 0, len(source.Items))}
	for _, item := range source.Items {
		content, err := toContent[T](&item, nil)
		if err != nil {
			return nil, err
		}

		result.Items = append(result.Items, *content)
	}

	return result, nil
}

// Get returns the content item with the ID.
func (c *ContentClient[T]) Get(ctx context.Context, id string, options *ContentsGetContentOptions) (*Content[T], error) {
	return toContent[T](c.api.GetContent(ctx, c.schema, id, options))
}

// Create adds a content item.
func (c *ContentClient[T]) Create(ctx context.Context, data T, options *ContentsPostContentOptions) (*Content[T], error) {
	values, err := toData(data)
	if err != nil {
		return nil, err
	}

	return toContent[T](c.api.PostContent(ctx, c.schema, values, options))
}

// Update replaces the data of a content item.
func (c *ContentClient[T]) Update(ctx context.Context, id string, data T, options *ContentsPutContentOptions) (*Content[T], error) {
	values, err := toData(data)
	if err != nil {
		return nil, err
	}

	return toContent[T](c.api.PutContent(ctx, c.schema, id, values, options))
}

func toContent[T any](source *ContentDto, err error) (*Content[T], error) {
	if err != nil {
		return nil, err
	}

	result := &Content[T]{ContentDto: *source}
	return result, json.Unmarshal(source.Data, &result.Data)
}

func toData(value any) (map[string]map[string]any, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return nil, err
	}

	decoder := json.NewDecoder(bytes.NewReader(data))
	// Otherwise large numbers are not exact.
	decoder.UseNumber()

	var result map[string]map[string]any
	err = decoder.Decode(&result)
	return result, err
}
