import time

import jwt
import pytest
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory

from conftest import client_with, other_key, sign
from features.identity.permissions import IsEditor

ran = []


@api_view(["GET", "POST"])
def default_protected(request):
    ran.append(request.method)
    return Response({})


def call(token=None, method="get"):
    headers = {"HTTP_AUTHORIZATION": f"Bearer {token}"} if token else {}
    return default_protected(getattr(APIRequestFactory(), method)("/", **headers))


def test_returns_the_signed_in_account_with_known_roles():
    response = client_with(sign(roles=("editor", "other-role"))).get("/api/me")

    assert response.status_code == 200
    assert response.json()["data"] == {"id": "user-ana", "name": "Demo Ana", "roles": ["editor"]}


def test_ignores_roles_of_another_client_and_realm_roles():
    token = sign(
        resource_access={"other": {"roles": ["editor"]}}, realm_access={"roles": ["editor", "author"]}
    )

    assert client_with(token).get("/api/me").json()["data"]["roles"] == []


@pytest.mark.parametrize(
    "token",
    [
        None,
        "not-a-token",
        sign(exp=int(time.time()) - 10),
        sign(aud="another-api"),
        sign(iss="https://elsewhere.test/realms/demo"),
        sign(exp=None),
        sign(sub=None),
        sign(key=other_key),
    ],
    ids=["missing", "garbage", "expired", "audience", "issuer", "no-expiry", "no-subject", "signature"],
)
def test_refuses_bad_tokens(token):
    response = client_with(token).get("/api/me")

    assert (response.status_code, response.json()["code"]) == (401, "ERR_UNAUTHORIZED")
    assert response["WWW-Authenticate"] == "Bearer"


def test_reports_unavailable_when_the_signing_keys_cannot_be_fetched(monkeypatch):
    def unreachable(self):
        raise jwt.PyJWKClientConnectionError("no route")

    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", unreachable)

    assert client_with(sign()).get("/api/me").status_code == 503


def test_is_closed_to_anyone_without_a_role_by_default():
    ran.clear()

    assert call().status_code == 401
    assert call(sign(roles=())).status_code == 403
    assert ran == []
    assert call(sign()).status_code == 200


def test_editor_permission_refuses_authors():
    view = api_view(["GET"])(lambda request: Response({}))
    view.cls.permission_classes = [IsEditor]
    request = APIRequestFactory().get("/", HTTP_AUTHORIZATION=f"Bearer {sign()}")

    assert view(request).status_code == 403


def test_limits_writes_per_account(settings):
    settings.WRITE_RATE_LIMIT = 2
    token = sign()

    assert [call(token, "post").status_code for _ in range(3)] == [200, 200, 429]
    assert call(token).status_code == 200
    assert call(sign(sub="user-budi"), "post").status_code == 200
