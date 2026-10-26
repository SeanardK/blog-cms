from rest_framework.decorators import api_view, permission_classes
from rest_framework.request import Request
from rest_framework.response import Response

from features.identity.permissions import IsSignedIn, identity_of
from shared.http.envelope import ok


@api_view(["GET"])
@permission_classes([IsSignedIn])
def me(request: Request) -> Response:
    user = identity_of(request)
    return ok({"id": user.id, "name": user.name, "roles": sorted(user.roles)}, "Account found.")
