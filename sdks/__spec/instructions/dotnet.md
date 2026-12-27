### Install the SDK

The SDK is available on [NuGet](https://www.nuget.org/packages/Squidex.ClientLibrary/). You can install it with:

```
dotnet add package Squidex.ClientLibrary
```

### Create a client

```csharp
using Squidex.ClientLibrary;

var client = new SquidexClient(new SquidexOptions
{
    AppName = "<APP_NAME>",
    ClientId = "<CLIENT_ID>",
    ClientSecret = "<CLIENT_SECRET>",
    Url = "<URL>"
});
```

The URL is optional if you are using Squidex Cloud.

### Optionally: Use the service collection

For ASP.NET Core there is a [package](https://www.nuget.org/packages/Squidex.ClientLibrary.ServiceExtensions/) to register the client in the service collection:

```
dotnet add package Squidex.ClientLibrary.ServiceExtensions
```

```csharp
services.AddSquidexClient(options =>
{
    options.AppName = "<APP_NAME>";
    options.ClientId = "<CLIENT_ID>";
    options.ClientSecret = "<CLIENT_SECRET>";
    options.Url = "<URL>";
});
```
