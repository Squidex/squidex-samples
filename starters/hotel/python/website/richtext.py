import re
from dataclasses import dataclass

import nh3
from bs4 import BeautifulSoup, NavigableString, PageElement, Tag

from .models import Hotel
from .site import Site

# Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
CONTENT_LINK = re.compile(r"(?:^contents?:|/api/content/[^/]+/[^/]+/)([\w-]+)/?$")


@dataclass
class TextPart:
    """Either HTML or a hotel."""

    html: str = ""
    hotel: Hotel | None = None


def get_text_parts(site: Site, text: str, hotels: list[Hotel]) -> list[TextPart]:
    """Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card."""
    body = BeautifulSoup(text, "html.parser")
    links = get_linked_hotels(site, body, hotels)

    parts = [TextPart()]
    for node in body.contents:
        hotel = find_single_hotel(node, links)

        if hotel:
            parts += [TextPart(hotel=hotel), TextPart()]
        else:
            parts[-1].html += node.decode() if isinstance(node, Tag) else node.output_ready()

    for part in parts:
        part.html = nh3.clean(part.html, link_rel=None).strip()

    return [part for part in parts if part.html or part.hotel]


def get_linked_hotels(site: Site, body: BeautifulSoup, hotels: list[Hotel]) -> dict[int, Hotel]:
    """Changes the links to the pages of the hotels and returns the hotel for each link."""
    hotels_by_id = {hotel.id: hotel for hotel in hotels}
    result = {}

    for link in body.find_all("a", href=CONTENT_LINK):
        match = CONTENT_LINK.search(str(link["href"]))
        hotel = hotels_by_id.get(match[1]) if match else None

        if hotel:
            link["href"] = f"/{site.locale}/hotels/{hotel.slug}"
            result[id(link)] = hotel
        else:
            # Keep only the text if the hotel is not published.
            link.unwrap()

    return result


def find_single_hotel(node: PageElement, links: dict[int, Hotel]) -> Hotel | None:
    if not isinstance(node, Tag) or node.name != "p":
        return None

    children = [x for x in node.contents if not isinstance(x, NavigableString) or x.strip()]
    if len(children) != 1:
        return None

    return links.get(id(children[0]))
