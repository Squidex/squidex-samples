from typing import Any

from squidex import ContentsDto, QueryDto

from .client import client
from .models import Destination, Hotel, MenuItem, Model, Post, Settings
from .site import Site


def get_hotels(site: Site, amenity_id: str = "", max_price: int = 0) -> list[Hotel]:
    filters = []

    if amenity_id:
        filters.append({"path": "data.amenities.iv", "op": "eq", "value": amenity_id})

    if max_price:
        filters.append({"path": "data.priceFrom.iv", "op": "le", "value": max_price})

    return query_hotels(site, q={"filter": {"and": filters}, "sort": [{"path": "data.name.iv", "order": "ascending"}]})


def get_hotels_by_id(site: Site, ids: list[str]) -> list[Hotel]:
    return query_hotels(site, ids=ids) if ids else []


def get_hotel(site: Site, slug: str) -> Hotel | None:
    hotels = query_hotels(site, q={"filter": {"path": "data.slug.iv", "op": "eq", "value": slug}, "take": 1})

    return hotels[0] if hotels else None


def query_hotels(site: Site, **query: Any) -> list[Hotel]:
    return to_models(site, Hotel, query_contents(site, "hotels", **query))


def get_posts(
    site: Site, take: int, page: int = 1, category: str = "", exclude: str = "", search: str = ""
) -> tuple[list[Post], int]:
    """Returns the posts of the page and the total number of posts."""
    filters = []

    if category:
        filters.append({"path": "data.category.iv", "op": "eq", "value": category})

    if exclude:
        filters.append({"path": "id", "op": "ne", "value": exclude})

    query: dict[str, Any] = {
        "filter": {"and": filters},
        "sort": [{"path": "data.published.iv", "order": "descending"}],
        "skip": (page - 1) * take,
        "take": take,
    }

    if search:
        query["fullText"] = search

    contents = query_contents(site, "posts", q=query)

    return to_models(site, Post, contents), contents.total


def get_destinations(site: Site) -> list[Destination]:
    query = {"sort": [{"path": "data.slug.iv", "order": "ascending"}]}

    return to_models(site, Destination, query_contents(site, "destinations", q=query))


def get_settings(site: Site) -> Settings:
    """The schema is a singleton, so there is always exactly one content."""
    return to_models(site, Settings, query_contents(site, "settings", q={"take": 1}))[0]


def get_menu(site: Site) -> list[MenuItem]:
    return query_pages(site, {"filter": {"path": "data.showInMenu.iv", "op": "eq", "value": True}})


def get_pages(site: Site) -> list[MenuItem]:
    return query_pages(site, {"sort": [{"path": "data.slug.iv", "order": "ascending"}]})


def query_pages(site: Site, query: dict[str, Any]) -> list[MenuItem]:
    return [MenuItem(**x.data) for x in query_contents(site, "pages", q=query).items]


def query_contents(site: Site, schema: str, **query: Any) -> ContentsDto:
    return client.contents.get_contents_post(
        schema,
        QueryDto(**query),
        # Returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
        flatten=True,
        languages=site.locale,
        # Squidex also returns drafts when the value is false.
        unpublished=site.is_preview or None,
    )


def to_models[T: Model](site: Site, model: type[T], contents: ContentsDto) -> list[T]:
    return [model(id=x.id, edit_token=x.edit_token if site.is_preview else None, **x.data) for x in contents.items]
