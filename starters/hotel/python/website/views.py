from hashlib import sha256
from typing import Any
from urllib.parse import quote, urlencode

from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect, HttpResponseServerError
from django.shortcuts import render
from django.utils import translation

from .cache import cached
from .content import get_destinations, get_menu, get_posts, get_settings
from .destinations import get_destination, get_tree
from .graphql import get_page, get_post
from .site import get_site, get_texts

MAX_PAGE = 10_000
MAX_SEARCH_LENGTH = 100
POSTS_PER_PAGE = 4

# Browsers load the styles again, when they have been changed.
STYLE_VERSION = sha256((settings.BASE_DIR / "static/css/site.css").read_bytes()).hexdigest()


@cached("hotels", "offers", "pages", "posts", "settings")
def show_content(request: HttpRequest, locale: str, slug: str = "") -> HttpResponse:
    # The start page has its own address.
    if slug == "home":
        return HttpResponseRedirect(f"/{locale}")

    page = get_page(get_site(request, locale), slug or "home")
    if page is None:
        return show_not_found(request, locale)

    return render_page(request, locale, "content", page["title"], page["description"], page=page)


@cached("destinations", "pages", "settings")
def show_destinations(request: HttpRequest, locale: str) -> HttpResponse:
    texts = get_texts(locale)["destinations"]
    tree = get_tree(get_destinations(get_site(request, locale)))

    return render_page(request, locale, "destinations", texts["title"], texts["intro"], tree=tree)


@cached("destinations", "hotels", "pages", "posts", "settings")
def show_destination(request: HttpRequest, locale: str, slug: str) -> HttpResponse:
    destination = get_destination(get_site(request, locale), slug)
    if destination is None:
        return show_not_found(request, locale)

    links = {"destinations": get_texts(locale)["destinations"]["title"]}
    links |= {f"destinations/{parent['slug']}": parent["name"] for parent in destination["path"]}

    return render_page(
        request,
        locale,
        "destination",
        destination["name"],
        destination["summary"],
        destination["photo"],
        destination=destination,
        links=links,
    )


@cached("pages", "posts", "settings")
def show_journal(request: HttpRequest, locale: str) -> HttpResponse:
    texts = get_texts(locale)

    # Ignore unknown values, because they come from the address.
    category = request.GET.get("category", "")
    if category not in texts["categories"]:
        category = ""

    page = min(max(to_int(request.GET.get("page")), 1), MAX_PAGE)
    search = request.GET.get("search", "").strip()[:MAX_SEARCH_LENGTH]

    def get_url(category: str, page: int = 1) -> str:
        query = {"category": category, "page": page if page > 1 else "", "search": search}
        query = {key: value for key, value in query.items() if value}

        return f"/{locale}/journal" + (f"?{urlencode(query)}" if query else "")

    site = get_site(request, locale)
    posts, total = get_posts(site, POSTS_PER_PAGE, page, category, search=search)

    categories = {"": texts["journal"]["all"], **texts["categories"]}

    return render_page(
        request,
        locale,
        "journal",
        texts["journal"]["title"],
        texts["journal"]["intro"],
        category=category,
        category_links=[
            {"url": get_url(key), "label": label, "is_active": key == category} for key, label in categories.items()
        ],
        newer_url=get_url(category, page - 1) if page > 1 else "",
        older_url=get_url(category, page + 1) if page * POSTS_PER_PAGE < total else "",
        posts=posts,
        search=search,
    )


@cached("authors", "hotels", "pages", "posts", "settings")
def show_post(request: HttpRequest, locale: str, slug: str) -> HttpResponse:
    result = get_post(get_site(request, locale), slug)
    if result is None:
        return show_not_found(request, locale)

    post = result["post"]

    return render_page(request, locale, "post", post.title, post.summary, post.photo, **result)


def show_not_found(request: HttpRequest, locale: str, path: str = "") -> HttpResponse:
    title = get_texts(locale)["notFound"]["title"]

    return render_page(request, locale, "not-found", title, status=404, is_not_found=True)


def show_error(request: HttpRequest) -> HttpResponse:
    return HttpResponseServerError("The website is not available. Please try again later.")


def redirect_to_locale(request: HttpRequest, path: str = "") -> HttpResponse:
    """Adds the language of the browser to addresses without language."""
    if path.startswith("api/") or "." in path:
        return show_not_found(request, "en")

    is_german = request.headers.get("Accept-Language", "").lower().startswith("de")
    url = f"/{'de' if is_german else 'en'}/{quote(path)}".rstrip("/")

    if request.META["QUERY_STRING"]:
        url += "?" + request.META["QUERY_STRING"]

    return HttpResponseRedirect(url)


def render_page(
    request: HttpRequest,
    locale: str,
    name: str,
    title: str,
    description: str = "",
    image: str = "",
    status: int = 200,
    **context: Any,
) -> HttpResponse:
    site = get_site(request, locale)

    context |= {
        "description": description,
        "image": image,
        "menu": get_menu(site),
        "settings": get_settings(site),
        "site": site,
        "style_version": STYLE_VERSION,
        "texts": get_texts(locale),
        "title": title,
    }

    # Defines the format of dates and prices.
    with translation.override(locale):
        return render(request, f"pages/{name}.html", context, status=status)


def to_int(value: str | None) -> int:
    try:
        return int(value or "")
    except ValueError:
        return 0
