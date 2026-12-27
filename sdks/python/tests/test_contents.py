import time
from contextlib import suppress
from uuid import uuid4

import pytest

from squidex import (
    AddLanguageDto,
    ApiException,
    BulkUpdateContentsDto,
    BulkUpdateContentsJobDto,
    BulkUpdateContentType,
    CreateSchemaDto,
    NotFoundException,
    QueryDto,
    SquidexClient,
    StringFieldPropertiesDto,
    UpsertSchemaFieldDto,
)


@pytest.fixture(scope="module")
def schema(client: SquidexClient) -> str:
    field = UpsertSchemaFieldDto(name="field1", properties=StringFieldPropertiesDto())

    return client.schemas.post_schema(
        CreateSchemaDto(name=f"schema-{uuid4()}", is_published=True, fields=[field])
    ).name


def test_should_create_and_fetch_content(client: SquidexClient, schema: str) -> None:
    data = {"field1": {"iv": str(uuid4())}}

    created = client.contents.post_content(schema, data, publish=True)
    content = client.contents.get_content(schema, created.id)

    assert content.data["field1"]["iv"] == data["field1"]["iv"]
    assert content.status == "Published"
    assert content.last_modified is not None


def test_should_only_return_draft_when_header_is_set(client: SquidexClient, schema: str) -> None:
    created = client.contents.post_content(schema, {"field1": {"iv": "draft"}})

    content = client.contents.get_content(schema, created.id, unpublished=True)
    assert content.status == "Draft"

    with pytest.raises(NotFoundException):
        client.contents.get_content(schema, created.id, unpublished=False)


def test_should_query_contents(client: SquidexClient, schema: str) -> None:
    value = str(uuid4())
    created = client.contents.post_content(schema, {"field1": {"iv": value}}, publish=True)

    by_filter = client.contents.get_contents(schema, filter=f"data/field1/iv eq '{value}'")
    assert [x.id for x in by_filter.items] == [created.id]

    query = {"filter": {"path": "data.field1.iv", "op": "eq", "value": value}}
    by_json = client.contents.get_contents_post(schema, QueryDto(q=query))
    assert [x.id for x in by_json.items] == [created.id]


def test_should_flatten_data(client: SquidexClient, schema: str) -> None:
    created = client.contents.post_content(schema, {"field1": {"iv": "flat"}}, publish=True)

    content = client.contents.get_content(schema, created.id, flatten=True)
    assert content.data == {"field1": "flat"}


def test_should_update_contents_with_bulk(client: SquidexClient, schema: str) -> None:
    job = BulkUpdateContentsJobDto(type=BulkUpdateContentType.UPSERT, schema_=schema, data={"field1": {"iv": "bulk"}})

    results = client.contents.bulk_update_contents(schema, BulkUpdateContentsDto(jobs=[job], publish=True))
    assert len(results) == 1
    assert results[0].error is None
    assert results[0].content_id


def test_should_query_with_graphql(client: SquidexClient) -> None:
    # The language already exists, if the tests have been executed before.
    with suppress(ApiException):
        client.apps.post_language(AddLanguageDto(language="de"))

    number = time.time_ns()
    field = UpsertSchemaFieldDto(name="title", partitioning="language", properties=StringFieldPropertiesDto())
    client.schemas.post_schema(CreateSchemaDto(name=f"graphql{number}", is_published=True, fields=[field]))

    created = client.contents.post_content(f"graphql{number}", {"title": {"en": "Hello", "de": "Hallo"}})

    query = {
        "query": f"query($id: String!) {{ item: findGraphql{number}Content(id: $id) {{ flatData {{ title }} }} }}",
        "variables": {"id": created.id},
    }

    published = client.contents.post_graphql(body=query)
    assert published["data"]["item"] is None

    draft = client.contents.post_graphql(body=query, languages="de", unpublished=True)
    assert draft["data"]["item"]["flatData"]["title"] == "Hallo"
