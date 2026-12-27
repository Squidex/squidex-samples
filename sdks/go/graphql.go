package squidex

import (
	"context"
	"encoding/json"
	"strings"
)

// GraphQLError is returned when the result of a query contains errors. Use [errors.As] to get it.
type GraphQLError struct {
	Messages []string
}

func (e *GraphQLError) Error() string {
	return "squidex: " + strings.Join(e.Messages, ", ")
}

// GraphQL executes a query. T describes the data of the result.
func GraphQL[T any](ctx context.Context, client *Client, query string, variables map[string]any, options *ContentsPostGraphQLOptions) (*T, error) {
	source, err := client.Contents.PostGraphQL(ctx, map[string]any{"query": query, "variables": variables}, options)
	if err != nil {
		return nil, err
	}

	data, err := json.Marshal(source)
	if err != nil {
		return nil, err
	}

	var result struct {
		Data   T `json:"data"`
		Errors []struct {
			Message string `json:"message"`
		} `json:"errors"`
	}
	if err := json.Unmarshal(data, &result); err != nil {
		return nil, err
	}

	if len(result.Errors) > 0 {
		graphError := &GraphQLError{}
		for _, x := range result.Errors {
			graphError.Messages = append(graphError.Messages, x.Message)
		}

		return nil, graphError
	}

	return &result.Data, nil
}
