import json
from base64 import b64encode
from hashlib import sha256

from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from django.utils.crypto import constant_time_compare
from django.utils.feedgenerator import Rss201rev2Feed

from .cache import cached, remove_pages
from .content import get_destinations, get_hotels, get_pages, get_posts
from .hotels import get_rooms
from .site import LOCALES, get_site, get_texts, get_url


def revalidate(request: HttpRequest) -> HttpResponse:
    """Called by the rule "Update website" in Squidex when a content has been changed."""
    if request.method != "POST":
        return HttpResponse(status=405)

    signature = b64encode(sha256(request.body + settings.REVALIDATE_SECRET.encode()).digest()).decode()

    if not constant_time_compare(request.headers.get("X-Signature", ""), signature):
        return HttpResponse("The signature is wrong.", status=401)

    schema = json.loads(request.body)["schema"]
    remove_pages(schema)

    return JsonResponse({"revalidated": schema})


def redirect_to_editor_sdk(request: HttpRequest) -> HttpResponse:
    return HttpResponseRedirect(f"{settings.SQUIDEX_URL}/scripts/editor-sdk.js")


@cached("posts")
def show_feed(request: HttpRequest, locale: str) -> HttpResponse:
    site = get_site(request, locale)
    texts = get_texts(locale)["journal"]

    feed = Rss201rev2Feed(
        title=f"Quiet Hours – {texts['title']}",
        link=get_url("/journal", locale),
        description=texts["intro"],
        feed_url=site.url,
        language=locale,
    )

    posts, _ = get_posts(site, take=20)
    for post in posts:
        link = get_url(f"/journal/{post.slug}", locale)

        feed.add_item(post.title, link, post.summary, pubdate=post.published, unique_id=link)

    return HttpResponse(feed.writeString("utf-8"), content_type=feed.content_type)


@cached("destinations", "hotels", "pages", "posts", "rooms")
def show_sitemap(request: HttpRequest) -> HttpResponse:
    site = get_site(request, "en")
    hotels = get_hotels(site)
    rooms = get_rooms(site)
    posts, _ = get_posts(site, take=200)

    # The slugs are the same for all languages.
    paths = ["/destinations", "/hotels", "/journal"]
    paths += ["" if page.slug == "home" else f"/{page.slug}" for page in get_pages(site)]
    paths += [f"/destinations/{destination.slug}" for destination in get_destinations(site)]
    paths += [f"/hotels/{hotel.slug}" for hotel in hotels]
    paths += [f"/hotels/{hotel.slug}/rooms/{room.slug}" for hotel in hotels for room in rooms if hotel.id in room.hotel]
    paths += [f"/journal/{post.slug}" for post in posts]

    urls = [get_url(path, locale) for path in paths for locale in LOCALES]

    return render(request, "sitemap.xml", {"urls": urls}, content_type="application/xml")
