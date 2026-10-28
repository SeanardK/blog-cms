from features.identity.identity import Identity
from features.posts.models import Post, Status


def may_edit(user: Identity, post: Post) -> bool:
    return user.is_editor or (post.author_id == user.id and post.status == Status.DRAFT)


def may_delete(user: Identity, post: Post) -> bool:
    return user.is_editor or (may_edit(user, post) and post.published_at is None)
