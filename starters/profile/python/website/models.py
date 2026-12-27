from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel


class Model(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel)

    @model_validator(mode="before")
    @classmethod
    def remove_empty_values(cls, values: Any) -> Any:
        # Use the default values for fields without value.
        if isinstance(values, dict):
            return {key: value for key, value in values.items() if value is not None}

        return values


class Basics(Model):
    first_name: str = ""
    last_name: str = ""
    profession: str = ""
    summary: str = ""
    image: list[str] = []
    github_link: str = ""
    blog_link: str = ""
    twitter_link: str = ""
    linked_in_link: str = ""
    email_address: str = ""
    legal_terms: str = ""

    @property
    def email_url(self) -> str:
        return f"mailto:{self.email_address}" if self.email_address else ""

    @property
    def links(self) -> list[dict[str, str]]:
        links = [
            {"name": "Github", "url": self.github_link, "icon": "social-github"},
            {"name": "Twitter", "url": self.twitter_link, "icon": "social-twitter"},
            {"name": "LinkedIn", "url": self.linked_in_link, "icon": "social-linkedin"},
            {"name": "Blog", "url": self.blog_link, "icon": "social-blog"},
        ]

        return [link for link in links if link["url"]]


class Project(Model):
    name: str = ""
    description: str = ""
    image: list[str] = []
    label: str = ""
    link: str = ""


class TimelineItem(Model):
    logo: list[str] = []
    start: datetime | None = Field(default=None, alias="from")
    end: datetime | None = Field(default=None, alias="to")

    @property
    def period(self) -> str:
        return f"{format_month(self.start)} - {format_month(self.end) or 'Now'}"


class Experience(TimelineItem):
    title: str = Field(default="", alias="position")
    text: str = Field(default="", alias="company")


class Education(TimelineItem):
    title: str = Field(default="", alias="degree")
    text: str = Field(default="", alias="school")


class Skill(Model):
    name: str = ""
    experience: str = ""


class Publication(Model):
    name: str = ""
    description: str = ""
    cover: list[str] = []
    link: str = ""


def format_month(value: datetime | None) -> str:
    return value.strftime("%b %Y") if value else ""
