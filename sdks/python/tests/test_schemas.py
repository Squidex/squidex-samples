from uuid import uuid4

from squidex import (
    ArrayFieldPropertiesDto,
    BooleanFieldPropertiesDto,
    CreateSchemaDto,
    FieldPropertiesDto,
    NumberFieldPropertiesDto,
    ReferencesFieldPropertiesDto,
    SquidexClient,
    StringFieldEditor,
    StringFieldPropertiesDto,
    UpsertSchemaFieldDto,
    UpsertSchemaNestedFieldDto,
)


def test_should_create_and_fetch_schema(client: SquidexClient) -> None:
    properties: dict[str, FieldPropertiesDto] = {
        "title": StringFieldPropertiesDto(is_required=True, editor=StringFieldEditor.TEXTAREA),
        "price": NumberFieldPropertiesDto(min_value=1, max_value=9.5),
        "active": BooleanFieldPropertiesDto(default_value=True, default_values={"en": None}),
        "related": ReferencesFieldPropertiesDto(schema_ids=[]),
        "items": ArrayFieldPropertiesDto(max_items=3),
    }

    fields = [UpsertSchemaFieldDto(name=name, properties=value) for name, value in properties.items()]
    fields[-1].nested = [UpsertSchemaNestedFieldDto(name="nested", properties=StringFieldPropertiesDto())]

    created = client.schemas.post_schema(CreateSchemaDto(name=f"schema-{uuid4()}", is_published=True, fields=fields))
    schema = client.schemas.get_schema(created.id)

    assert schema.name == created.name
    assert schema.is_published
    assert {x.name: type(x.properties) for x in schema.fields} == {k: type(v) for k, v in properties.items()}

    title, price, active, _, items = schema.fields

    assert isinstance(title.properties, StringFieldPropertiesDto)
    assert title.properties.is_required
    assert title.properties.editor == StringFieldEditor.TEXTAREA

    assert isinstance(price.properties, NumberFieldPropertiesDto)
    assert price.properties.max_value == 9.5

    assert isinstance(active.properties, BooleanFieldPropertiesDto)
    assert active.properties.default_values == {"en": None}

    assert items.nested
    assert isinstance(items.nested[0].properties, StringFieldPropertiesDto)
