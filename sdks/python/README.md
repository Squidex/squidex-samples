# Squidex Python SDK

> [!NOTE]
> **[Squidex/sdk-python](https://github.com/Squidex/sdk-python) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/python](https://github.com/Squidex/squidex-samples/tree/master/sdks/python). Please open issues and pull requests there.

[![PyPI](https://img.shields.io/pypi/v/squidex)](https://pypi.org/project/squidex/)

The official Python SDK for [Squidex](https://squidex.io), the open source headless CMS. Requires Python 3.10 or newer.

## Installation

```bash
pip install squidex
```

## Usage

Create a client in the settings of your app and use its ID and secret:

```python
from squidex import SquidexClient

client = SquidexClient(
    app_name="my-app",
    client_id="my-app:default",
    client_secret="client-secret",
    # url="https://your.squidex-deployment",
)

posts = client.contents.get_contents("blog")

for post in posts.items:
    print(post.id, post.data["title"]["iv"])
```

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

The data of a content item is a normal `dict`:

```python
client.contents.post_content("blog", {"title": {"iv": "Hello Python"}}, publish=True)
```

Use `custom_headers` to send additional headers with each request and `timeout` to limit the seconds per request.

GraphQL returns contents with their references in one request:

```python
result = client.contents.post_graphql(
    body={
        "query": "query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }",
        "variables": {"top": 5},
    },
    languages="en",
)

for post in result["data"]["queryBlogContents"]:
    print(post["flatData"]["title"])
```

Errors in the query do not raise an exception. They are returned as `errors`. Use `unpublished=True` to get drafts.

## Fields, triggers and flow steps

There is one class for each type of field, rule trigger and flow step. The type is set automatically:

```python
from squidex import CreateSchemaDto, NumberFieldPropertiesDto, StringFieldPropertiesDto, UpsertSchemaFieldDto

client.schemas.post_schema(CreateSchemaDto(name="blog", is_published=True, fields=[
    UpsertSchemaFieldDto(name="title", properties=StringFieldPropertiesDto(is_required=True)),
    UpsertSchemaFieldDto(name="stars", properties=NumberFieldPropertiesDto(max_value=5)),
]))

for field in client.schemas.get_schema("blog").fields:
    if isinstance(field.properties, StringFieldPropertiesDto):
        print(field.name, field.properties.max_length)
```

## Handling errors

The SDK raises an `ApiException` when the API returns an error:

```python
from squidex import ApiException, NotFoundException

try:
    client.schemas.get_schema("blog")
except NotFoundException:
    print("The schema does not exist.")
except ApiException as error:
    print(error.status, error.body)
```

## Documentation

* [API reference](https://cloud.squidex.io/api/docs)

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
