import logging
from urllib.parse import quote

from django.http import HttpRequest, HttpResponse, HttpResponseRedirect

from .booking import BookingForm, create_booking
from .cache import cached
from .content import get_hotels, get_hotels_by_id
from .hotels import get_amenities, get_hotel_details, get_room_details
from .review import ReviewForm, create_review
from .richtext import get_text_parts
from .site import get_site, get_texts
from .views import render_page, show_not_found, to_int

logger = logging.getLogger(__name__)

HOTEL_PRICES = [175, 200, 250]


@cached("amenities", "hotels", "pages", "settings")
def show_hotels(request: HttpRequest, locale: str) -> HttpResponse:
    site = get_site(request, locale)
    texts = get_texts(locale)["hotels"]
    amenities = get_amenities(site)

    # The address contains the slug, but hotels reference the ID. Unknown values are ignored.
    amenity = next((x for x in amenities if x.slug == request.GET.get("amenity")), None)

    max_price = to_int(request.GET.get("maxPrice"))
    if max_price not in HOTEL_PRICES:
        max_price = 0

    return render_page(
        request,
        locale,
        "hotels",
        texts["title"],
        texts["intro"],
        amenities=amenities,
        amenity=amenity,
        hotels=get_hotels(site, amenity.id if amenity else "", max_price),
        max_price=max_price,
        prices=HOTEL_PRICES,
    )


# The website has no login, therefore the forms are not protected with a CSRF token.
@cached("amenities", "destinations", "hotels", "offers", "pages", "reviews", "rooms", "settings")
def show_hotel(request: HttpRequest, locale: str, slug: str) -> HttpResponse:
    site = get_site(request, locale)

    details = get_hotel_details(site, slug)
    if details is None:
        return show_not_found(request, locale)

    hotel = details["hotel"]

    # Both forms are sent to the address of the page.
    is_post = request.method == "POST"
    is_review = request.GET.get("form") == "review"

    form = BookingForm(request.POST if is_post and not is_review else None)
    has_failed = False

    review_form = ReviewForm(request.POST if is_post and is_review else None)
    has_review_failed = False

    # Redirect, so that the forms are not sent again when the page is reloaded.
    if form.is_valid():
        try:
            create_booking(site, hotel, None, form)
        except Exception:
            logger.exception("Failed to create the booking request.")
            has_failed = True
        else:
            return HttpResponseRedirect(f"/{locale}/hotels/{quote(slug)}?sent=true#booking")

    if review_form.is_valid():
        try:
            create_review(hotel, review_form)
        except Exception:
            logger.exception("Failed to create the review.")
            has_review_failed = True
        else:
            return HttpResponseRedirect(f"/{locale}/hotels/{quote(slug)}?reviewed=true#reviews")

    is_review_sent = request.GET.get("reviewed") == "true"

    return render_page(
        request,
        locale,
        "hotel",
        hotel.name,
        hotel.summary,
        hotel.photo,
        form=form,
        has_failed=has_failed,
        has_review_failed=has_review_failed,
        is_review_open=review_form.is_bound or is_review_sent,
        is_review_sent=is_review_sent,
        is_sent=request.GET.get("sent") == "true",
        parts=get_text_parts(site, hotel.description, []),
        review_form=review_form,
        **details,
    )


@cached("hotels", "pages", "rooms", "settings")
def show_room(request: HttpRequest, locale: str, slug: str, room_slug: str) -> HttpResponse:
    site = get_site(request, locale)

    details = get_room_details(site, slug, room_slug)
    if details is None:
        # The preview button in Squidex only knows the ID of the hotel.
        hotels = get_hotels_by_id(site, [slug])
        if not hotels:
            return show_not_found(request, locale)

        return HttpResponseRedirect(f"/{locale}/hotels/{hotels[0].slug}/rooms/{quote(room_slug)}")

    hotel = details["hotel"]
    room = details["room"]

    form = BookingForm(request.POST if request.method == "POST" else None)
    has_failed = False

    if form.is_valid():
        try:
            create_booking(site, hotel, room, form)
        except Exception:
            logger.exception("Failed to create the booking request.")
            has_failed = True
        else:
            # Redirect, so that the request is not sent again when the page is reloaded.
            return HttpResponseRedirect(f"/{locale}/hotels/{quote(slug)}/rooms/{quote(room_slug)}?sent=true#booking")

    return render_page(
        request,
        locale,
        "room",
        f"{room.name}, {hotel.name}",
        hotel.summary,
        room.photo,
        form=form,
        has_failed=has_failed,
        is_sent=request.GET.get("sent") == "true",
        links={"hotels": get_texts(locale)["hotels"]["title"], f"hotels/{hotel.slug}": hotel.name},
        parts=get_text_parts(site, room.description, []),
        **details,
    )
