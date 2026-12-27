from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect
from django.utils.crypto import constant_time_compare, salted_hmac
from django.utils.http import url_has_allowed_host_and_scheme

COOKIE_NAME = "preview"


def is_preview(request: HttpRequest) -> bool:
    return constant_time_compare(request.COOKIES.get(COOKIE_NAME, ""), get_preview_token())


def start_preview(request: HttpRequest) -> HttpResponse:
    """Squidex opens this address when an editor clicks the preview button."""
    if not constant_time_compare(request.GET.get("secret", ""), settings.PREVIEW_SECRET):
        return HttpResponse("The preview secret is wrong.", status=401)

    response = redirect_to_path(request)
    response.set_cookie(
        COOKIE_NAME,
        get_preview_token(),
        httponly=True,
        samesite="Lax",
        secure=settings.SITE_URL.startswith("https://"),
    )

    return response


def exit_preview(request: HttpRequest) -> HttpResponse:
    response = redirect_to_path(request)
    response.delete_cookie(COOKIE_NAME)

    return response


def redirect_to_path(request: HttpRequest) -> HttpResponse:
    path = request.GET.get("path", "")

    # Only redirect to our own pages.
    if not path.startswith("/") or not url_has_allowed_host_and_scheme(path, allowed_hosts=None):
        path = "/"

    return HttpResponseRedirect(path)


def get_preview_token() -> str:
    # Nobody can create the value of the cookie without the secret.
    return salted_hmac(COOKIE_NAME, "enabled", settings.PREVIEW_SECRET, algorithm="sha256").hexdigest()
