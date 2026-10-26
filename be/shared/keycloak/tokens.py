import logging
from functools import lru_cache
from typing import Any

import jwt
from django.conf import settings

from shared.http.errors import Unauthorized, Unavailable

logger = logging.getLogger("keycloak")


@lru_cache(maxsize=1)
def jwks_client() -> jwt.PyJWKClient:
    return jwt.PyJWKClient(settings.KEYCLOAK_JWKS_URL, cache_keys=False, lifespan=300, timeout=5)


def verify_token(token: str) -> dict[str, Any]:
    try:
        key = jwks_client().get_signing_key_from_jwt(token)
        claims: dict[str, Any] = jwt.decode(
            token,
            key.key,
            algorithms=["RS256"],
            audience=settings.KEYCLOAK_AUDIENCE,
            issuer=settings.KEYCLOAK_ISSUER,
            options={"require": ["exp", "iss", "aud", "sub"]},
        )
    except jwt.PyJWKClientConnectionError as error:
        logger.warning("signing keys unreachable")
        raise Unavailable("Sign in is not available right now.") from error
    except jwt.PyJWTError as error:
        raise Unauthorized() from error
    return claims
