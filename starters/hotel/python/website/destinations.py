from dataclasses import dataclass
from typing import Any

from .graphql import HOTEL_FRAGMENT, query_content
from .models import Destination
from .sections import to_hotels, to_ids, to_posts
from .site import Site

# The tree has three levels: continents, countries and places. One query returns the levels above and below.
DESTINATION_QUERY = (
    HOTEL_FRAGMENT
    + """
query DestinationBySlug($filter: String!, $preview: Boolean!) {
    items: queryDestinationsContents(filter: $filter, top: 1) {
        editToken @include(if: $preview)
        flatData {
            name slug summary
            photo { id }
            parent { flatData { name slug parent { flatData { name slug } } } }
        }
        referencingHotelsContents { ...HotelCard }
        referencingPostsContents { ...PostCard }
        referencingDestinationsContents(orderby: "data/slug/iv") {
            ...ChildDestination
            referencingDestinationsContents(orderby: "data/slug/iv") { ...ChildDestination }
        }
    }
}
fragment ChildDestination on Destinations {
    flatData { name slug }
    referencingHotelsContents { ...HotelCard }
    referencingPostsContents { ...PostCard }
}
fragment PostCard on Posts {
    id
    editToken @include(if: $preview)
    flatData { title slug summary category published cover { id } }
}"""
)


@dataclass
class DestinationNode:
    """A destination with everything below it."""

    destination: Destination
    children: list["DestinationNode"]


def get_tree(destinations: list[Destination], parent_id: str = "") -> list[DestinationNode]:
    return [
        DestinationNode(destination, get_tree(destinations, destination.id))
        for destination in destinations
        if "".join(destination.parent) == parent_id
    ]


def get_destination(site: Site, slug: str) -> dict[str, Any] | None:
    source = query_content(site, DESTINATION_QUERY, slug)
    if source is None:
        return None

    data = source["flatData"]
    children = source["referencingDestinationsContents"]

    # The hotels and posts of the lower levels also belong to a destination.
    levels = [source, *children, *(place for child in children for place in child["referencingDestinationsContents"])]
    posts = [post for level in levels for post in level["referencingPostsContents"]]
    posts.sort(key=lambda x: x["flatData"]["published"] or "", reverse=True)

    return {
        "edit_token": source.get("editToken"),
        "name": data["name"] or "",
        "summary": data["summary"] or "",
        "photo": next(iter(to_ids(data["photo"])), ""),
        "path": get_path(data),
        "children": [child["flatData"] for child in children],
        "hotels": to_hotels([hotel for level in levels for hotel in level["referencingHotelsContents"]]),
        "posts": to_posts(posts),
    }


def get_path(data: dict[str, Any]) -> list[dict[str, Any]]:
    """Returns all parents, from the continent down to the parent of this destination."""
    if not data.get("parent"):
        return []

    parent = data["parent"][0]["flatData"]

    return [*get_path(parent), parent]
