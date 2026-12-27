from concurrent.futures import ThreadPoolExecutor
from typing import Any

from django.conf import settings
from squidex import QueryDto, SquidexClient

from .models import Basics, Education, Experience, Project, Publication, Skill

client = SquidexClient(
    app_name=settings.SQUIDEX_APP_NAME,
    client_id=settings.SQUIDEX_CLIENT_ID,
    client_secret=settings.SQUIDEX_CLIENT_SECRET,
    timeout=30,
    url=settings.SQUIDEX_URL,
)


def get_profile() -> dict[str, Any]:
    with ThreadPoolExecutor() as executor:
        basics = executor.submit(query, Basics, "basics")
        projects = executor.submit(query, Project, "projects", "data.year.iv", "descending")
        experience = executor.submit(query, Experience, "experience", "data.from.iv", "descending")
        skills = executor.submit(query, Skill, "skills", "data.name.iv", "ascending")
        education = executor.submit(query, Education, "education", "data.from.iv", "descending")
        publications = executor.submit(query, Publication, "publications")

    return {
        "basics": next(iter(basics.result()), Basics()),
        "projects": projects.result(),
        "experience": experience.result(),
        "skills": skills.result(),
        "education": education.result(),
        "publications": publications.result(),
    }


def query[T](model: type[T], schema: str, sort_path: str = "", sort_order: str = "") -> list[T]:
    sort = [{"path": sort_path, "order": sort_order}] if sort_path else []

    # Flatten returns "name": "..." instead of "name": { "iv": "..." }.
    contents = client.contents.get_contents_post(schema, QueryDto(q={"sort": sort}), flatten=True)

    return [model(**content.data) for content in contents.items]
