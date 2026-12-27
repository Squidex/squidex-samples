from collections.abc import Callable
from functools import wraps
from hashlib import sha256
from uuid import uuid4

from django.core.cache import cache
from django.http import HttpRequest, HttpResponse

from .preview import is_preview

# Load changes at least once per minute, or earlier when Squidex calls /api/revalidate.
CACHE_SECONDS = 60


def cached(*schemas: str) -> Callable:
    """Stores the response until one of the schemas has been changed."""

    def decorator(view: Callable[..., HttpResponse]) -> Callable[..., HttpResponse]:
        @wraps(view)
        def wrapper(request: HttpRequest, *args, **kwargs) -> HttpResponse:
            # Drafts must never be stored in the cache or replaced by cached pages.
            if is_preview(request):
                response = view(request, *args, **kwargs)
                response["Cache-Control"] = "no-store"
                return response

            if request.method != "GET":
                return view(request, *args, **kwargs)

            # A changed content creates a new version, so that older pages are not found anymore.
            versions = [cache.get(get_version_key(schema), "") for schema in schemas]
            key = sha256(repr((versions, request.get_full_path())).encode()).hexdigest()

            response = cache.get(key)
            if response is None:
                response = view(request, *args, **kwargs)

                if response.status_code == 200:
                    cache.set(key, response, CACHE_SECONDS)

            return response

        return wrapper

    return decorator


def remove_pages(schema: str) -> None:
    cache.set(get_version_key(schema), uuid4().hex, None)


def get_version_key(schema: str) -> str:
    return "version-" + sha256(schema.encode()).hexdigest()
