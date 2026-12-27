import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

SQUIDEX_URL = os.environ.get("SQUIDEX_URL", "https://cloud.squidex.io").rstrip("/")
SQUIDEX_APP_NAME = os.environ.get("SQUIDEX_APP_NAME", "")
SQUIDEX_CLIENT_ID = os.environ.get("SQUIDEX_CLIENT_ID", "")
SQUIDEX_CLIENT_SECRET = os.environ.get("SQUIDEX_CLIENT_SECRET", "")

PREVIEW_SECRET = os.environ.get("PREVIEW_SECRET", "preview")
REVALIDATE_SECRET = os.environ.get("REVALIDATE_SECRET", "revalidate")
SITE_URL = os.environ.get("SITE_URL", "http://localhost:3000").rstrip("/")

# Shows details about errors. Never use it in production.
DEBUG = os.environ.get("DEBUG") == "true"

# The website never uses the host of the request, only SITE_URL.
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = ["website"]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
]

ROOT_URLCONF = "website.urls"
WSGI_APPLICATION = "quiethours.wsgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "OPTIONS": {
            "builtins": ["django.templatetags.l10n", "website.templatetags.website"],
        },
    }
]

# Use a shared cache like Redis if you have several servers or processes.
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "OPTIONS": {"MAX_ENTRIES": 1000},
    }
}

# Serves the files in "static" without prefix, for example "/css/site.css".
WHITENOISE_ROOT = BASE_DIR / "static"
WHITENOISE_MAX_AGE = 3600

DATA_UPLOAD_MAX_MEMORY_SIZE = 64 * 1024

TIME_ZONE = "UTC"

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
