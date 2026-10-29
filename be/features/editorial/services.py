from dataclasses import dataclass

from django.db import transaction
from django.utils import timezone

from features.identity.identity import Identity
from features.posts.models import Post, Status
from features.posts.queries import lock_post
from shared.http.errors import Conflict, Invalid


@dataclass(frozen=True)
class Transition:
    sources: tuple[Status, ...]
    target: Status


submit = Transition((Status.DRAFT,), Status.IN_REVIEW)
send_back = Transition((Status.IN_REVIEW, Status.UNPUBLISHED), Status.DRAFT)
publish = Transition((Status.IN_REVIEW, Status.UNPUBLISHED, Status.DRAFT), Status.PUBLISHED)
unpublish = Transition((Status.PUBLISHED,), Status.UNPUBLISHED)


def move(user: Identity, post_id: int, transition: Transition, note: str = "") -> None:
    with transaction.atomic():
        post = lock_post(user, post_id)
        if post.status not in transition.sources:
            raise Conflict(f"A post that is {post.get_status_display().lower()} cannot do that.")
        if transition.target in (Status.IN_REVIEW, Status.PUBLISHED):
            require_body(post)
        post.status = transition.target
        post.review_note = note
        if transition.target == Status.PUBLISHED and post.published_at is None:
            post.published_at = timezone.now()
        post.save()


def require_body(post: Post) -> None:
    if not post.body.strip():
        raise Invalid(fields={"body": "Write something before sending it on."})
