import html
import math
from typing import Any

import nh3
from django.db.models import QuerySet
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response

from features.posts.markdown import render_markdown
from features.posts.models import Post, Status
from features.posts.queries import with_relations
from shared.http.envelope import ok
from shared.http.errors import NotFound
from shared.http.pagination import paginate
from shared.times import stamp

excerpt_length = 200
sitemap_limit = 50_000
words_per_minute = 220


def published() -> QuerySet[Post]:
    return with_relations().filter(status=Status.PUBLISHED)


def excerpt_of(post: Post) -> str:
    if post.excerpt:
        return post.excerpt
    rendered = render_markdown(post.body[:2000])
    text = " ".join(html.unescape(nh3.clean(rendered, tags=set())).split())
    if len(text) <= excerpt_length:
        return text
    return text[:excerpt_length].rsplit(" ", 1)[0] + "..."


def read_minutes(body: str) -> int:
    return max(1, math.ceil(len(body.split()) / words_per_minute))


def public_item(post: Post) -> dict[str, Any]:
    category = post.category
    return {
        "title": post.title,
        "slug": post.slug,
        "excerpt": excerpt_of(post),
        "coverUrl": post.cover_url,
        "author": {"name": post.author.name},
        "category": {"name": category.name, "slug": category.slug} if category else None,
        "tags": [{"name": tag.name, "slug": tag.slug} for tag in post.tags.all()],
        "publishedAt": stamp(post.published_at),
        "updatedAt": stamp(post.updated_at),
        "readMinutes": read_minutes(post.body),
    }


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_list(request: Request) -> Response:
    posts = published().order_by("-published_at", "-id")
    if category := request.query_params.get("category"):
        posts = posts.filter(category__slug=category)
    if tag := request.query_params.get("tag"):
        posts = posts.filter(tags__slug=tag)
    page, meta = paginate(request, posts)
    return ok([public_item(post) for post in page], "Articles found.", meta=meta)


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_detail(request: Request, slug: str) -> Response:
    post = published().filter(slug=slug).first()
    if post is None:
        raise NotFound()
    return ok(
        {**public_item(post), "summary": post.excerpt, "html": render_markdown(post.body)}, "Article found."
    )


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def public_slugs(request: Request) -> Response:
    rows = (
        Post.objects.filter(status=Status.PUBLISHED)
        .order_by("-published_at", "-id")
        .values_list("slug", "updated_at")[:sitemap_limit]
    )
    return ok([{"slug": slug, "updatedAt": stamp(updated)} for slug, updated in rows], "Slugs found.")
