# Squidex Java SDK

> [!NOTE]
> **[Squidex/sdk-java](https://github.com/Squidex/sdk-java) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/java](https://github.com/Squidex/squidex-samples/tree/master/sdks/java). Please open issues and pull requests there.

[![Maven Central](https://img.shields.io/maven-central/v/io.squidex/squidex)](https://central.sonatype.com/artifact/io.squidex/squidex)

The official Java SDK for [Squidex](https://squidex.io), the open source headless CMS. Requires Java 11 or newer.

## Installation

Replace `VERSION` with the version from [Maven Central](https://central.sonatype.com/artifact/io.squidex/squidex).

Gradle:

```groovy
dependencies {
    implementation 'io.squidex:squidex:VERSION'
}
```

Maven:

```xml
<dependency>
    <groupId>io.squidex</groupId>
    <artifactId>squidex</artifactId>
    <version>VERSION</version>
</dependency>
```

## Usage

Create a client in the settings of your app and use its ID and secret:

```java
import com.squidex.api.SquidexClient;
import com.squidex.api.types.ContentDto;
import com.squidex.api.types.ContentsDto;

SquidexClient client = SquidexClient.builder()
    .appName("my-app")
    .clientId("my-app:default")
    .clientSecret("client-secret")
    // .url("https://your.squidex-deployment")
    .build();

ContentsDto posts = client.contents().getContents("blog").execute();

for (ContentDto post : posts.getItems()) {
    System.out.println(post.getId());
}
```

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

GraphQL returns contents with their references in one request:

```java
Map<String, Object> query = Map.of(
    "query", "query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }",
    "variables", Map.of("top", 5));

Object result = client.contents().postGraphQL().body(query).languages("en").execute();
```

The result consists of maps and lists. Convert it with Gson if you want to use your own classes. Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished(true)` to get drafts.

## Handling errors

The SDK throws an `ApiException` when the API returns an error:

```java
import com.squidex.api.core.ApiException;

try {
    client.schemas().getSchema("blog").execute();
} catch (ApiException e) {
    System.out.println(e.getCode() + ": " + e.getMessage());
}
```

## Documentation

* [Java SDK](https://docs.squidex.io/02-documentation/software-development-kits/java)
* [API reference](https://cloud.squidex.io/api/docs)

## Changes in 2.0

Version 1.x was generated with Fern. Since version 2.0 the SDK is generated with the [OpenAPI Generator](https://openapi-generator.tech), therefore some method signatures are different.

## Custom templates

The folder `templates` contains changed templates of the OpenAPI Generator:

* `api.mustache`: Uses `x-method-name` and `x-header-name` for the names of methods and headers.
* `pojo.mustache`: Has no properties for discriminators and ignores unknown fields.
* `JSON.mustache`: Selects the type with the discriminator and writes the discriminator to the JSON.

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
