### Install the SDK

The SDK is available on [pkg.go.dev](https://pkg.go.dev/github.com/squidex/sdk-go). You can install it with:

```
go get github.com/squidex/sdk-go
```

### Create a client

```go
import squidex "github.com/squidex/sdk-go"

client, err := squidex.NewClient(squidex.Options{
    AppName:      "<APP_NAME>",
    ClientID:     "<CLIENT_ID>",
    ClientSecret: "<CLIENT_SECRET>",
    URL:          "<URL>",
})
```

The URL is optional if you are using Squidex Cloud.
