from typing import Any

from django.db import IntegrityError, transaction

from features.identity.authors import remember_author
from features.identity.identity import Identity
from features.posts.models import Post
from features.posts.policy import may_delete, may_edit
from features.posts.queries import lock_post
from features.taxonomy.models import Category, Tag
from shared.http.errors import Conflict, Forbidden, Invalid
from shared.slugs import unique_slug

plain_fields = {"title": "title", "body": "body", "excerpt": "excerpt", "coverUrl": "cover_url"}
slug_attempts = 3


def create_draft(user: Identity, data: dict[str, Any]) -> Post:
    post = Post(author=remember_author(user))
    apply(post, data)
    return post


def update_post(user: Identity, post_id: int, data: dict[str, Any]) -> None:
    with transaction.atomic():
        post = lock_post(user, post_id)
        if not may_edit(user, post):
            raise Forbidden("Only an editor can change a post that has left draft.")
        if user.id == post.author_id:
            remember_author(user)
        apply(post, data)


def delete_post(user: Identity, post_id: int) -> None:
    with transaction.atomic():
        post = lock_post(user, post_id)
        if not may_delete(user, post):
            raise Forbidden("Only an editor can delete this post.")
        post.delete()


def apply(post: Post, data: dict[str, Any]) -> None:
    retitled = post._state.adding or data.get("title", post.title) != post.title
    for name, field in plain_fields.items():
        if name in data:
            setattr(post, field, data[name])
    if "categoryId" in data:
        post.category = find_category(data["categoryId"])
    tags = find_tags(data["tagIds"]) if "tagIds" in data else None
    save_with_slug(post, tags, follows_title=retitled and post.published_at is None)


def save_with_slug(post: Post, tags: list[Tag] | None, follows_title: bool) -> None:
    for _ in range(slug_attempts):
        if follows_title:
            post.slug = unique_slug(Post, post.title, "post", exclude_id=post.pk)
        try:
            with transaction.atomic():
                post.save()
                if tags is not None:
                    post.tags.set(tags)
            return
        except IntegrityError:
            if post._state.adding:
                post.pk = None
    raise Conflict("Could not reserve an address for this title. Try again.")


def find_category(category_id: int | None) -> Category | None:
    if category_id is None:
        return None
    category = Category.objects.filter(pk=category_id).first()
    if category is None:
        raise Invalid(fields={"categoryId": "That category does not exist."})
    return category


def find_tags(tag_ids: list[int]) -> list[Tag]:
    tags = list(Tag.objects.filter(pk__in=tag_ids))
    if len(tags) != len(set(tag_ids)):
        raise Invalid(fields={"tagIds": "One of those tags does not exist."})
    return tags
