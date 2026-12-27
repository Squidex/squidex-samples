from datetime import datetime
from typing import Any

from django import template
from django.conf import settings
from django.utils.formats import date_format, number_format
from django.utils.translation import get_language

register = template.Library()


@register.filter
def get(values: dict[str, Any], key: str) -> Any:
    return values.get(key, "")


@register.filter
def price(value: float) -> str:
    number = number_format(value, 0, force_grouping=True)

    return f"{number}\u00a0€" if get_language() == "de" else f"€{number}"


@register.filter
def long_date(value: datetime | None) -> str:
    return date_format(value, "j. F Y" if get_language() == "de" else "F j, Y") if value else ""


@register.filter
def image_url(image_id: str, query: str) -> str:
    return f"{settings.SQUIDEX_URL}/api/assets/{settings.SQUIDEX_APP_NAME}/{image_id}?{query}&auto=true"


@register.inclusion_tag("components/stars.html")
def stars(value: int, label: str = "") -> dict[str, Any]:
    """Needs no label if the rating is also shown as text."""
    return {"colors": ["bg-warning" if index < value else "bg-base-300" for index in range(5)], "label": label}


@register.inclusion_tag("components/photo.html")
def photo(id: str, alt: str, sizes: str, css: str, eager: bool = False) -> dict[str, Any]:
    return {
        "id": id,
        "alt": alt,
        "css": css,
        "loading": "eager" if eager else "lazy",
        "sizes": sizes,
        "src": image_url(id, "width=800&mode=Max"),
        "srcset": ", ".join(f"{image_url(id, f'width={width}&mode=Max')} {width}w" for width in (400, 800, 1600)),
    }
