from django.urls import path, register_converter

from . import changes, endpoints, hotel_views, preview, views
from .site import LOCALES


class LocaleConverter:
    regex = "|".join(LOCALES)

    def to_python(self, value: str) -> str:
        return value

    def to_url(self, value: str) -> str:
        return value


register_converter(LocaleConverter, "locale")

handler500 = views.show_error

urlpatterns = [
    path("<locale:locale>", views.show_content),
    path("<locale:locale>/", views.show_content),
    path("<locale:locale>/destinations", views.show_destinations),
    path("<locale:locale>/destinations/<slug>", views.show_destination),
    path("<locale:locale>/hotels", hotel_views.show_hotels),
    path("<locale:locale>/hotels/<slug>", hotel_views.show_hotel),
    path("<locale:locale>/hotels/<slug>/rooms/<room_slug>", hotel_views.show_room),
    path("<locale:locale>/journal", views.show_journal),
    path("<locale:locale>/journal/rss.xml", endpoints.show_feed),
    path("<locale:locale>/journal/<slug>", views.show_post),
    path("<locale:locale>/<slug>", views.show_content),
    path("<locale:locale>/<path:path>", views.show_not_found),
    path("api/preview", preview.start_preview),
    path("api/preview/exit", preview.exit_preview),
    path("api/preview/live", changes.send_changes),
    path("api/revalidate", endpoints.revalidate),
    path("editor/squidex.js", endpoints.redirect_to_editor_sdk),
    path("sitemap.xml", endpoints.show_sitemap),
    path("", views.redirect_to_locale),
    path("<path:path>", views.redirect_to_locale),
]
