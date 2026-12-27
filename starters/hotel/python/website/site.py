import json
from dataclasses import dataclass
from functools import cache
from typing import Any
from urllib.parse import quote

from django.conf import settings
from django.http import HttpRequest

from .preview import is_preview

LOCALES = ["en", "de"]


@dataclass(frozen=True)
class Site:
    """The settings of the current request for templates and queries."""

    locale: str
    # The path without language, for example "/hotels".
    path: str
    is_preview: bool

    @property
    def other_locale(self) -> str:
        return "de" if self.locale == "en" else "en"

    @property
    def squidex_url(self) -> str:
        return settings.SQUIDEX_URL

    @property
    def url(self) -> str:
        return get_url(self.path, self.locale)

    @property
    def alternates(self) -> dict[str, str]:
        return {locale: get_url(self.path, locale) for locale in LOCALES}


def get_site(request: HttpRequest, locale: str) -> Site:
    path = quote(request.path.removeprefix(f"/{locale}").rstrip("/"))

    return Site(locale, path, is_preview(request))


def get_url(path: str, locale: str) -> str:
    return f"{settings.SITE_URL}/{locale}{path}"


@cache
def get_texts(locale: str) -> dict[str, Any]:
    """Converts keys like "menu.hotels" to groups, so that templates can use {{ texts.menu.hotels }}."""
    values = json.loads((settings.BASE_DIR / "texts" / f"{locale}.json").read_text("utf-8"))
    result: dict[str, Any] = {}

    for key, value in values.items():
        *groups, name = key.split(".")

        target = result
        for group in groups:
            target = target.setdefault(group, {})

        target[name] = value

    return result
