from typing import Any

from rest_framework.response import Response


def ok(data: Any, message: str, status: int = 200, meta: dict[str, int] | None = None) -> Response:
    body: dict[str, Any] = {"message": message, "data": data}
    if meta is not None:
        body["meta"] = meta
    return Response(body, status=status)
