from typing import Any

from features.posts.models import Post
from features.taxonomy.serializers import TermOutput
from shared.times import stamp


def post_item(post: Post) -> dict[str, Any]:
    return {
        "id": post.pk,
        "title": post.title,
        "slug": post.slug,
        "status": post.status,
        "author": {"id": post.author.id, "name": post.author.name},
        "category": TermOutput(post.category).data if post.category else None,
        "updatedAt": stamp(post.updated_at),
        "publishedAt": stamp(post.published_at),
    }


def post_detail(post: Post) -> dict[str, Any]:
    return {
        **post_item(post),
        "body": post.body,
        "excerpt": post.excerpt,
        "coverUrl": post.cover_url,
        "tags": TermOutput(post.tags.all(), many=True).data,
        "reviewNote": post.review_note,
        "createdAt": stamp(post.created_at),
    }
