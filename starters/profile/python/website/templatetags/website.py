from typing import Any

from django import template
from django.conf import settings

register = template.Library()


@register.inclusion_tag("components/photo.html")
def photo(ids: list[str], mode: str, alt: str, css: str, width: int, height: int) -> dict[str, Any]:
    def get_url(scale: int) -> str:
        query = f"width={width * scale}&height={height * scale}&mode={mode}&auto=true"

        return f"{settings.SQUIDEX_URL}/api/assets/{settings.SQUIDEX_APP_NAME}/{ids[0]}?{query}"

    return {
        "alt": alt,
        "css": css,
        "height": height,
        "src": get_url(1) if ids else "/images/placeholder.jpg",
        "srcset": f"{get_url(1)}, {get_url(2)} 2x" if ids else "",
        "width": width,
    }
