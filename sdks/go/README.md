# Squidex Go SDK

> [!NOTE]
> **[Squidex/sdk-go](https://github.com/Squidex/sdk-go) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/go](https://github.com/Squidex/squidex-samples/tree/master/sdks/go). Please open issues and pull requests there.

[![Go Reference](https://pkg.go.dev/badge/github.com/squidex/sdk-go.svg)](https://pkg.go.dev/github.com/squidex/sdk-go)

The official Go SDK for [Squidex](https://squidex.io), the open source headless CMS. Requires Go 1.25 or newer and has no other dependencies.

## Installation

```bash
go get github.com/squidex/sdk-go
```

## Usage

Create a client in the settings of your app and use its ID and secret. Describe the data of your content items with a struct:

```go
package main

import (
	"context"
	"fmt"
	"log"

	squidex "github.com/squidex/sdk-go"
)

type Post struct {
	Title map[string]string `json:"title"`
}

func main() {
	client, err := squidex.NewClient(squidex.Options{
		AppName:      "my-app",
		ClientID:     "my-app:default",
		ClientSecret: "client-secret",
		// URL: "https://your.squidex-deployment",
	})
	if err != nil {
		log.Fatal(err)
	}

	posts, err := squidex.ContentsOf[Post](client, "blog").Query(context.Background(), squidex.QueryDto{}, nil)
	if err != nil {
		log.Fatal(err)
	}

	for _, post := range posts.Items {
		fmt.Println(post.Id, post.Data.Title["iv"])
	}
}
```

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

Optional values are pointers, so that you can also send `false` or `0`. Use `squidex.Ptr` to create them:

```go
post := Post{Title: map[string]string{"iv": "Hello Go"}}

created, err := squidex.ContentsOf[Post](client, "blog").Create(ctx, post, &squidex.ContentsPostContentOptions{
	Publish: squidex.Ptr(true),
})
```

Use `Headers` to send additional headers with each request and `HTTPClient` to configure a timeout or a proxy. Without it, only the context limits the duration of a request.

GraphQL returns contents with their references in one request:

```go
type Result struct {
	Posts []struct {
		FlatData struct {
			Title string `json:"title"`
		} `json:"flatData"`
	} `json:"posts"`
}

query := "query($top: Int!) { posts: queryBlogContents(top: $top) { flatData { title } } }"
variables := map[string]any{"top": 5}

result, err := squidex.GraphQL[Result](ctx, client, query, variables, &squidex.ContentsPostGraphQLOptions{
	Languages: squidex.Ptr("en"),
})
if err != nil {
	return err
}

for _, post := range result.Posts {
	fmt.Println(post.FlatData.Title)
}
```

Errors in the query are returned as `*squidex.GraphQLError`. Set `Unpublished` to get drafts.

## Fields, triggers and flow steps

There is one struct for each type of field, rule trigger and flow step. The type is set automatically:

```go
schema, err := client.Schemas.PostSchema(ctx, squidex.CreateSchemaDto{
	Name:        "blog",
	IsPublished: squidex.Ptr(true),
	Fields: []squidex.UpsertSchemaFieldDto{
		{Name: "title", Properties: squidex.FieldPropertiesDto{Value: &squidex.StringFieldPropertiesDto{IsRequired: squidex.Ptr(true)}}},
		{Name: "stars", Properties: squidex.FieldPropertiesDto{Value: &squidex.NumberFieldPropertiesDto{MaxValue: squidex.Ptr(5.0)}}},
	},
})
if err != nil {
	return err
}

for _, field := range schema.Fields {
	switch properties := field.Properties.Value.(type) {
	case *squidex.StringFieldPropertiesDto:
		fmt.Println(field.Name, *properties.IsRequired)
	case *squidex.NumberFieldPropertiesDto:
		fmt.Println(field.Name, *properties.MaxValue)
	}
}
```

The value is an `*squidex.UnknownValue`, if your server has a type that is not part of the SDK yet.

## Handling errors

The SDK returns an `*squidex.Error` when the API returns an error:

```go
_, err := client.Schemas.GetSchema(ctx, "blog")

var apiError *squidex.Error
if errors.As(err, &apiError) && apiError.StatusCode == http.StatusNotFound {
	fmt.Println("The schema does not exist.")
} else if err != nil {
	return err
}
```

## Documentation

* [API reference](https://cloud.squidex.io/api/docs)

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
