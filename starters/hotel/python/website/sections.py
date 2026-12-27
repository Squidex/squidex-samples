from dataclasses import dataclass, field
from typing import Any

from .content import get_hotels_by_id, get_posts
from .hotels import get_offers
from .models import Hotel, Offer, Post
from .richtext import TextPart, get_text_parts
from .site import Site

DEFAULT_POSTS_COUNT = 3


@dataclass
class Section:
    """A component of a page or post, rendered with the template of the same name."""

    template: str
    title: str = ""


@dataclass
class GallerySection(Section):
    images: list[str] = field(default_factory=list)
    caption: str = ""


@dataclass
class HeroSection(Section):
    text: str = ""
    image: str = ""
    link_text: str = ""
    link_url: str = ""


@dataclass
class HotelListSection(Section):
    hotels: list[Hotel] = field(default_factory=list)


@dataclass
class LatestPostsSection(Section):
    posts: list[Post] = field(default_factory=list)


@dataclass
class OfferListSection(Section):
    offers: list[Offer] = field(default_factory=list)


@dataclass
class PhotoNote:
    x: float
    y: float
    title: str
    text: str
    hotel: Hotel | None


@dataclass
class PhotoNotesSection(Section):
    image: str = ""
    anchor: str = ""
    notes: list[PhotoNote] = field(default_factory=list)


@dataclass
class QuoteSection(Section):
    text: str = ""
    source: str = ""


@dataclass
class TextSection(Section):
    parts: list[TextPart] = field(default_factory=list)


def get_sections(site: Site, sources: list[dict[str, Any]] | None) -> list[Section]:
    sections = [to_section(site, source) for source in sources or []]

    # The schema can get new components before the website supports them.
    return [section for section in sections if section]


def to_section(site: Site, source: dict[str, Any]) -> Section | None:
    title = source.get("title") or ""

    match source["__typename"]:
        case "GalleryComponent":
            return GallerySection("sections/gallery.html", title, to_ids(source["images"]), source["caption"] or "")
        case "HeroComponent":
            image = to_ids(source["image"])

            return HeroSection(
                "sections/hero.html",
                title,
                text=source["intro"] or "",
                image=image[0] if image else "",
                link_text=source["linkText"] or "",
                link_url=get_local_link(site, source["linkUrl"] or ""),
            )
        case "HotelListComponent":
            return HotelListSection("sections/hotel-list.html", title, to_hotels(source["hotels"]))
        case "LatestPostsComponent":
            posts, _ = get_posts(site, take=int(source["count"] or DEFAULT_POSTS_COUNT))

            return LatestPostsSection("sections/latest-posts.html", title, posts)
        case "OfferListComponent":
            return to_offer_list(site, title)
        case "PhotoNotesComponent":
            return to_photo_notes(site, title, source["photo"] or {})
        case "QuoteComponent":
            return QuoteSection("sections/quote.html", title, source["quote"] or "", source["source"] or "")
        case "TextComponent":
            content = source["content"] or {}
            hotels = to_hotels(content.get("contents"))

            return TextSection("sections/text.html", title, get_text_parts(site, content.get("text") or "", hotels))
        case _:
            return None


def to_offer_list(site: Site, title: str) -> OfferListSection | None:
    """The list is hidden, when there are no offers."""
    offers = get_offers(site)
    hotels = get_hotels_by_id(site, list({id for offer in offers for id in offer.hotels}))

    for offer in offers:
        offer.hotel_cards = [hotel for hotel in hotels if hotel.id in offer.hotels]

    return OfferListSection("sections/offer-list.html", title, offers) if offers else None


def to_photo_notes(site: Site, title: str, photo: dict[str, Any]) -> PhotoNotesSection:
    """The structure of the photo is defined by static/editor/photo-notes.html."""
    image = photo.get("image") or ""
    notes = photo.get("notes") or []

    # References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
    ids = {id for note in notes if (id := get_hotel_id(note))}
    hotels = {hotel.id: hotel for hotel in get_hotels_by_id(site, list(ids))}

    return PhotoNotesSection(
        "sections/photo-notes.html",
        title,
        image=image,
        anchor=f"note-{image[:8]}",
        notes=[
            PhotoNote(
                x=note.get("x") or 0,
                y=note.get("y") or 0,
                title=note.get("title") or "",
                text=note.get("text") or "",
                hotel=hotels.get(get_hotel_id(note)),
            )
            for note in notes
        ],
    )


def get_hotel_id(note: dict[str, Any]) -> str:
    return (note.get("hotel") or {}).get("id") or ""


def to_hotels(sources: list[dict[str, Any]] | None) -> list[Hotel]:
    result = []

    for source in sources or []:
        data = source["flatData"]
        values = {**data, "id": source["id"], "photos": to_ids(data["photos"])}

        result.append(Hotel(edit_token=source.get("editToken"), **values))

    return result


def to_posts(sources: list[dict[str, Any]] | None) -> list[Post]:
    result = []

    for source in sources or []:
        data = source["flatData"]
        values = {**data, "id": source["id"], "cover": to_ids(data["cover"])}

        result.append(Post(edit_token=source.get("editToken"), **values))

    return result


def to_ids(assets: list[dict[str, Any]] | None) -> list[str]:
    return [asset["id"] for asset in assets or []]


def get_local_link(site: Site, url: str) -> str:
    return f"/{site.locale}{url}" if url.startswith("/") else url
