import json
import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from django.conf import settings
from django.core.cache import cache
from rest_framework.test import APIClient

from shared.keycloak.tokens import jwks_client

signing_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
other_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)


def sign(sub="user-ana", name="Demo Ana", roles=("author",), key=signing_key, **overrides):
    claims = {
        "sub": sub,
        "name": name,
        "iss": settings.KEYCLOAK_ISSUER,
        "aud": settings.KEYCLOAK_AUDIENCE,
        "exp": int(time.time()) + 300,
        "resource_access": {settings.KEYCLOAK_CLIENT_ID: {"roles": list(roles)}},
        **overrides,
    }
    claims = {claim: value for claim, value in claims.items() if value is not None}
    return jwt.encode(claims, key, algorithm="RS256", headers={"kid": "test-key"})


@pytest.fixture(autouse=True)
def keycloak_keys(monkeypatch):
    public = json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(signing_key.public_key()))
    keys = {"keys": [{**public, "kid": "test-key", "use": "sig", "alg": "RS256"}]}
    jwks_client.cache_clear()
    cache.clear()
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda self: keys)


def client_with(token=None):
    client = APIClient()
    if token:
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.fixture
def anonymous():
    return client_with()


@pytest.fixture
def author():
    return client_with(sign())


@pytest.fixture
def other_author():
    return client_with(sign(sub="user-budi", name="Demo Budi"))


@pytest.fixture
def editor():
    return client_with(sign(sub="user-eka", name="Demo Eka", roles=("editor",)))


@pytest.fixture
def reader():
    return client_with(sign(sub="user-citra", name="Demo Citra", roles=()))
