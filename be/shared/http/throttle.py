from __future__ import annotations

from typing import TYPE_CHECKING

from django.conf import settings
from rest_framework.permissions import SAFE_METHODS
from rest_framework.request import Request
from rest_framework.throttling import SimpleRateThrottle

if TYPE_CHECKING:
    from rest_framework.views import APIView


class WriteThrottle(SimpleRateThrottle):
    scope = "write"

    def get_rate(self) -> str:
        return f"{settings.WRITE_RATE_LIMIT}/min"

    def get_cache_key(self, request: Request, view: APIView) -> str | None:
        if request.method in SAFE_METHODS:
            return None
        user = getattr(request.user, "id", None)
        return f"write:{user or self.get_ident(request)}"
