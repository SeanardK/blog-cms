from rest_framework.decorators import api_view, permission_classes
from rest_framework.request import Request
from rest_framework.response import Response

from features.editorial.serializers import ReturnInput
from features.editorial.services import Transition, move, publish, send_back, submit, unpublish
from features.identity.permissions import IsEditor, identity_of
from features.posts.outputs import post_detail
from features.posts.queries import find_post
from shared.http.envelope import ok
from shared.http.serializers import validated


def moved(request: Request, post_id: int, transition: Transition, message: str, note: str = "") -> Response:
    user = identity_of(request)
    move(user, post_id, transition, note)
    return ok(post_detail(find_post(user, post_id)), message)


@api_view(["POST"])
def submit_post(request: Request, post_id: int) -> Response:
    return moved(request, post_id, submit, "Sent for review.")


@api_view(["POST"])
@permission_classes([IsEditor])
def return_post(request: Request, post_id: int) -> Response:
    data = validated(ReturnInput(data=request.data))
    return moved(request, post_id, send_back, "Returned to draft.", data["note"])


@api_view(["POST"])
@permission_classes([IsEditor])
def publish_post(request: Request, post_id: int) -> Response:
    return moved(request, post_id, publish, "Published.")


@api_view(["POST"])
@permission_classes([IsEditor])
def unpublish_post(request: Request, post_id: int) -> Response:
    return moved(request, post_id, unpublish, "Unpublished.")
