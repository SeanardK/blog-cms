from django.db import models
from django.utils.text import slugify


def unique_slug(model: type[models.Model], text: str, fallback: str, exclude_id: int | None = None) -> str:
    base = slugify(text)[:200].strip("-") or fallback
    taken = set(
        model._default_manager.filter(slug__startswith=base)
        .exclude(pk=exclude_id)
        .values_list("slug", flat=True)
    )
    candidate, number = base, 2
    while candidate in taken:
        candidate, number = f"{base}-{number}", number + 1
    return candidate
