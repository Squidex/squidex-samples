from datetime import datetime
from typing import Any

from django.utils.translation import get_language
from pydantic import BaseModel, ConfigDict, model_validator
from pydantic.alias_generators import to_camel


class Model(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    @model_validator(mode="before")
    @classmethod
    def remove_empty_values(cls, values: Any) -> Any:
        # Drafts can have empty fields. Use the default values for them.
        if isinstance(values, dict):
            return {key: value for key, value in values.items() if value is not None}

        return values


class Location(Model):
    latitude: float
    longitude: float


class Room(Model):
    name_en: str = ""
    name_de: str = ""
    size: float = 0
    guests: int = 0
    price: float = 0

    @property
    def name(self) -> str:
        return self.name_de if get_language() == "de" and self.name_de else self.name_en


class Hotel(Model):
    id: str
    edit_token: str = ""
    name: str = ""
    slug: str = ""
    place: str = ""
    summary: str = ""
    description: str = ""
    photos: list[str] = []
    price_from: float = 0
    amenities: list[str] = []
    location: Location | None = None
    rooms: list[Room] = []

    @property
    def photo(self) -> str:
        return self.photos[0] if self.photos else ""

    @property
    def other_photos(self) -> list[str]:
        return self.photos[1:]


class Post(Model):
    id: str
    edit_token: str = ""
    title: str = ""
    slug: str = ""
    summary: str = ""
    category: str = ""
    cover: list[str] = []
    published: datetime | None = None

    @property
    def photo(self) -> str:
        return self.cover[0] if self.cover else ""


class MenuItem(Model):
    title: str = ""
    slug: str = ""
