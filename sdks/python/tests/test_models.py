import pytest
from pydantic import ValidationError

from squidex import FieldDto, FieldPropertiesDto, StringFieldPropertiesDto, UpsertSchemaFieldDto


def test_should_set_discriminator() -> None:
    properties = StringFieldPropertiesDto(is_required=True)
    properties.is_required = False

    assert properties.to_dict() == {"fieldType": "String", "isRequired": False}


def test_should_create_subclass_from_dict() -> None:
    field = UpsertSchemaFieldDto.model_validate(
        {"name": "title", "properties": {"fieldType": "String", "maxLength": 10}}
    )

    assert field.properties == StringFieldPropertiesDto(max_length=10)


def test_should_keep_properties_of_unknown_types() -> None:
    source = {"fieldType": "Custom", "isRequired": True, "custom": {"key": 1}}

    properties = FieldPropertiesDto.from_dict(source)
    assert properties
    assert properties.to_dict() == source


def test_should_fail_when_base_class_is_used() -> None:
    with pytest.raises(ValidationError, match="Use a subclass"):
        FieldPropertiesDto()


def test_should_ignore_unknown_fields() -> None:
    link = {"href": "/", "method": "GET", "unknown": 1}
    source = {"fieldId": 1, "name": "title", "properties": {"fieldType": "String", "unknown": 1}, "_links": {"a": link}}
    source |= {"isHidden": False, "isLocked": False, "isDisabled": False, "partitioning": "invariant", "unknown": 1}

    field = FieldDto.from_dict(source)
    assert field
    assert isinstance(field.properties, StringFieldPropertiesDto)
