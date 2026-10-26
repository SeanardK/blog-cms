from __future__ import annotations

from typing import TYPE_CHECKING

from rest_framework.permissions import BasePermission
from rest_framework.request import Request

from features.identity.identity import Identity

if TYPE_CHECKING:
    from rest_framework.views import APIView


def identity_of(request: Request) -> Identity:
    user = request.user
    assert isinstance(user, Identity)
    return user


class IsSignedIn(BasePermission):
    def has_permission(self, request: Request, view: APIView) -> bool:
        return isinstance(request.user, Identity)


class IsAuthor(BasePermission):
    def has_permission(self, request: Request, view: APIView) -> bool:
        return isinstance(request.user, Identity) and request.user.is_author


class IsEditor(BasePermission):
    def has_permission(self, request: Request, view: APIView) -> bool:
        return isinstance(request.user, Identity) and request.user.is_editor
