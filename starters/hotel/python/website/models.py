from datetime import datetime
from typing import Any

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


class Amenity(Model):
    id: str
    name: str = ""
    slug: str = ""


class Destination(Model):
    id: str
    edit_token: str = ""
    name: str = ""
    slug: str = ""
    summary: str = ""
    parent: list[str] = []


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
    # The IDs of the contents.
    amenities: list[str] = []
    destination: list[str] = []
    location: Location | None = None

    @property
    def photo(self) -> str:
        return self.photos[0] if self.photos else ""

    @property
    def other_photos(self) -> list[str]:
        return self.photos[1:]


class Room(Model):
    id: str
    edit_token: str = ""
    hotel: list[str] = []
    name: str = ""
    slug: str = ""
    description: str = ""
    photos: list[str] = []
    size: float = 0
    guests: int = 0
    price: float = 0

    @property
    def photo(self) -> str:
        return self.photos[0] if self.photos else ""

    @property
    def other_photos(self) -> list[str]:
        return self.photos[1:]


class Offer(Model):
    edit_token: str = ""
    title: str = ""
    text: str = ""
    discount: float = 0
    valid_to: datetime | None = None
    hotels: list[str] = []

    # Only used in the list for all hotels.
    hotel_cards: list[Hotel] = []


class Review(Model):
    edit_token: str = ""
    name: str = ""
    rating: int = 0
    text: str = ""


class SettingsLink(Model):
    label: str = ""
    url: str = ""


class Settings(Model):
    name: str = ""
    logo: list[str] = []
    footer: str = ""
    email: str = ""
    phone: str = ""
    address: str = ""
    links: list[SettingsLink] = []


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
