from typing import Any

from .client import client
from .content import get_posts
from .models import Post
from .sections import get_sections, to_ids
from .site import Site

# The aliases are required, because the field "text" has another type in the other components.
SECTIONS = """
    __typename
    ... on GalleryComponent { caption images { id } }
    ... on HotelListComponent { title hotels { ...HotelCard } }
    ... on PhotoNotesComponent { title photo }
    ... on QuoteComponent { quote: text source }
    ... on TextComponent { content: text { text contents { ...HotelCard } } }"""

HOTEL_FRAGMENT = """
fragment HotelCard on Hotels {
    id
    editToken @include(if: $preview)
    flatData { name slug place summary priceFrom photos { id } }
}
"""

POST_QUERY = (
    HOTEL_FRAGMENT
    + """
query PostBySlug($filter: String!, $preview: Boolean!) {
    items: queryPostsContents(filter: $filter, top: 1) {
        id
        editToken @include(if: $preview)
        flatData {
            title summary category published
            cover { id }
            author { id flatData { name role } }
            body {"""
    + SECTIONS
    + """ }
        }
    }
}"""
)

PAGE_QUERY = (
    HOTEL_FRAGMENT
    + """
query PageBySlug($filter: String!, $preview: Boolean!) {
    items: queryPagesContents(filter: $filter, top: 1) {
        id
        editToken @include(if: $preview)
        flatData {
            title description
            sections {"""
    + SECTIONS
    + """
                ... on HeroComponent { title intro: text image { id } linkText linkUrl }
                ... on LatestPostsComponent { title count }
                ... on OfferListComponent { title }
            }
        }
    }
}"""
)


def get_post(site: Site, slug: str) -> dict[str, Any] | None:
    """GraphQL returns a page or post with all hotels and authors in one request."""
    source = query_content(site, POST_QUERY, slug)
    if source is None:
        return None

    data = source["flatData"]
    values = {**data, "id": source["id"], "slug": slug, "cover": to_ids(data["cover"])}
    post = Post(edit_token=source.get("editToken"), **values)

    related, _ = get_posts(site, take=2, category=post.category, exclude=post.id)

    return {
        "post": post,
        "author": get_author(data),
        "related": related,
        "sections": get_sections(site, data["body"]),
    }


def get_page(site: Site, slug: str) -> dict[str, Any] | None:
    source = query_content(site, PAGE_QUERY, slug)
    if source is None:
        return None

    data = source["flatData"]

    return {
        "edit_token": source.get("editToken"),
        "title": data["title"] or "",
        "description": data["description"] or "",
        "sections": get_sections(site, data["sections"]),
    }


def get_author(data: dict[str, Any]) -> str:
    if not data["author"]:
        return ""

    author = data["author"][0]["flatData"]

    return ", ".join(x for x in (author["name"], author["role"]) if x)


def query_content(site: Site, query: str, slug: str) -> dict[str, Any] | None:
    # Double the quotes, because the slug comes from the address.
    escaped = slug.replace("'", "''")
    variables = {"filter": f"data/slug/iv eq '{escaped}'", "preview": site.is_preview}

    result = client.contents.post_graphql(
        body={"query": query, "variables": variables},
        languages=site.locale,
        unpublished=site.is_preview or None,
    )

    # GraphQL returns errors with the status code 200.
    if result.get("errors"):
        raise RuntimeError(f"The GraphQL query failed: {result['errors']}")

    items = result["data"]["items"]

    return items[0] if items else None
