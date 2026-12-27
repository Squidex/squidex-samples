from datetime import UTC, datetime
from typing import Any

from .content import get_destinations, get_hotel, query_contents, to_models
from .models import Amenity, Hotel, Offer, Review, Room
from .site import Site


def get_hotel_details(site: Site, slug: str) -> dict[str, Any] | None:
    """Loads everything that belongs to a hotel."""
    hotel = get_hotel(site, slug)
    if hotel is None:
        return None

    reviews = get_reviews(site, hotel)

    return {
        "hotel": hotel,
        "amenities": [amenity for amenity in get_amenities(site) if amenity.id in hotel.amenities],
        "destination": next((x for x in get_destinations(site) if x.id in hotel.destination), None),
        "offers": get_offers(site, hotel.id),
        "rating": get_rating(reviews),
        "reviews": reviews,
        "rooms": get_rooms(site, hotel.id),
    }


def get_room_details(site: Site, hotel_slug: str, room_slug: str) -> dict[str, Any] | None:
    hotel = get_hotel(site, hotel_slug)
    if hotel is None:
        return None

    # Search only in the rooms of this hotel, because the address could contain the room of another hotel.
    rooms = get_rooms(site, hotel.id)

    room = next((x for x in rooms if x.slug == room_slug), None)
    if room is None:
        return None

    return {"hotel": hotel, "room": room, "others": [x for x in rooms if x is not room]}


def get_amenities(site: Site) -> list[Amenity]:
    query = {"sort": [{"path": "data.slug.iv", "order": "ascending"}]}

    return to_models(site, Amenity, query_contents(site, "amenities", q=query))


def get_offers(site: Site, hotel_id: str = "") -> list[Offer]:
    """Returns only the offers that are valid today, for one hotel or for all."""
    today = f"{datetime.now(UTC).date()}T00:00:00Z"

    filters: list[dict[str, Any]] = [
        {"path": "data.validFrom.iv", "op": "le", "value": today},
        {
            "or": [
                {"path": "data.validTo.iv", "op": "empty"},
                {"path": "data.validTo.iv", "op": "ge", "value": today},
            ]
        },
    ]

    if hotel_id:
        filters.append({"path": "data.hotels.iv", "op": "eq", "value": hotel_id})

    query = {"filter": {"and": filters}, "sort": [{"path": "data.discount.iv", "order": "descending"}]}

    return to_models(site, Offer, query_contents(site, "offers", q=query))


def get_reviews(site: Site, hotel: Hotel) -> list[Review]:
    """Visitors create reviews as drafts, so only the published ones are returned."""
    query = {
        "filter": {"path": "data.hotel.iv", "op": "eq", "value": hotel.id},
        "sort": [{"path": "created", "order": "descending"}],
    }

    return to_models(site, Review, query_contents(site, "reviews", q=query))


def get_rooms(site: Site, hotel_id: str = "") -> list[Room]:
    """Returns the rooms of one hotel or of all."""
    filters = [{"path": "data.hotel.iv", "op": "eq", "value": hotel_id}] if hotel_id else []
    query = {"filter": {"and": filters}, "sort": [{"path": "data.price.iv", "order": "ascending"}]}

    return to_models(site, Room, query_contents(site, "rooms", q=query))


def get_rating(reviews: list[Review]) -> dict[str, Any] | None:
    """Calculates the average of all published reviews."""
    if not reviews:
        return None

    average = sum(review.rating for review in reviews) / len(reviews)

    return {"average": average, "count": len(reviews), "stars": int(average + 0.5)}
