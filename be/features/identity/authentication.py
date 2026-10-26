from django.conf import settings
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.request import Request

from features.identity.identity import Identity, identity_from
from shared.http.errors import Unauthorized
from shared.keycloak.tokens import verify_token


class KeycloakAuthentication(BaseAuthentication):
    def authenticate(self, request: Request) -> tuple[Identity, str] | None:
        parts = get_authorization_header(request).split()
        if not parts or parts[0].lower() != b"bearer":
            return None
        if len(parts) != 2:
            raise Unauthorized()
        token = parts[1].decode("latin-1")
        return identity_from(verify_token(token), settings.KEYCLOAK_CLIENT_ID), token

    def authenticate_header(self, request: Request) -> str:
        return "Bearer"
