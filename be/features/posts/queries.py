from django.db.models import QuerySet

from features.identity.identity import Identity
from features.posts.models import Post
from shared.http.errors import NotFound


def with_relations() -> QuerySet[Post]:
    return Post.objects.select_related("author", "category").prefetch_related("tags")


def visible_to(user: Identity) -> QuerySet[Post]:
    posts = with_relations()
    return posts if user.is_editor else posts.filter(author_id=user.id)


def find_post(user: Identity, post_id: int) -> Post:
    post = visible_to(user).filter(pk=post_id).first()
    if post is None:
        raise NotFound()
    return post


def lock_post(user: Identity, post_id: int) -> Post:
    posts = Post.objects.select_for_update()
    if not user.is_editor:
        posts = posts.filter(author_id=user.id)
    post = posts.filter(pk=post_id).first()
    if post is None:
        raise NotFound()
    return post
