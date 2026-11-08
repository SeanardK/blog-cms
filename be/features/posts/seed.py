from django.db import transaction
from django.utils import timezone

from features.identity.models import Author
from features.posts.models import Post, Status
from features.taxonomy.models import Category, Tag

editor_id = "00000000-0000-4000-8000-000000000001"
author_id = "00000000-0000-4000-8000-000000000002"

body = """This is sample text for trying the application. It is not a real article.

## What you can do here

- Write a draft in Markdown
- Send it to an editor
- Publish it to this public site

> Replace this sample with your own writing.

```
docker compose up -d --build
```
"""

samples = [
    ("Demo: how a story moves to publication", Status.PUBLISHED, "guides", ["workflow"], editor_id),
    ("Demo: writing with Markdown", Status.PUBLISHED, "guides", ["writing"], author_id),
    ("Demo: notes from the editorial desk", Status.PUBLISHED, "notes", ["workflow", "writing"], editor_id),
    ("Demo: a draft still being written", Status.DRAFT, "notes", [], author_id),
    ("Demo: waiting for an editor", Status.IN_REVIEW, "guides", ["writing"], author_id),
]


summaries = {
    "Demo: how a story moves to publication": "Sample entry about drafts, review, and publishing.",
    "Demo: writing with Markdown": "Sample entry about headings, lists, quotes, and code.",
    "Demo: notes from the editorial desk": "Sample entry with notes for writers and editors.",
}


@transaction.atomic
def seed_demo() -> bool:
    if Post.objects.exists():
        return False
    authors = {
        key: Author.objects.get_or_create(id=key, defaults={"name": name})[0]
        for key, name in ((editor_id, "Demo Ana"), (author_id, "Demo Budi"))
    }
    categories = {
        slug: Category.objects.get_or_create(slug=slug, defaults={"name": name})[0]
        for slug, name in (("guides", "Guides"), ("notes", "Notes"))
    }
    tags = {
        slug: Tag.objects.get_or_create(slug=slug, defaults={"name": name})[0]
        for slug, name in (("workflow", "Workflow"), ("writing", "Writing"))
    }
    for title, status, category, tag_slugs, owner in samples:
        post = Post.objects.create(
            author=authors[owner],
            title=title,
            slug=title.lower().replace(":", "").replace(" ", "-"),
            body=body,
            excerpt=summaries.get(title, ""),
            category=categories[category],
            status=status,
            published_at=timezone.now() if status == Status.PUBLISHED else None,
        )
        post.tags.set(tags[slug] for slug in tag_slugs)
    return True
