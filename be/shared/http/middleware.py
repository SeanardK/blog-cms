import logging
import time
import uuid
from collections.abc import Callable

from django.http import HttpRequest, HttpResponse

from shared.http.errors import TooLarge, json_error

logger = logging.getLogger("request")
max_body_bytes = 256 * 1024

Handler = Callable[[HttpRequest], HttpResponse]


def request_log(get_response: Handler) -> Handler:
    def handle(request: HttpRequest) -> HttpResponse:
        request_id = uuid.uuid4().hex
        started = time.monotonic()
        response = get_response(request)
        response["X-Request-Id"] = request_id
        logger.info(
            "%s %s %s %dms id=%s",
            request.method,
            request.path,
            response.status_code,
            (time.monotonic() - started) * 1000,
            request_id,
        )
        return response

    return handle


def body_limit(get_response: Handler) -> Handler:
    def handle(request: HttpRequest) -> HttpResponse:
        length = request.META.get("CONTENT_LENGTH") or "0"
        if length.isdigit() and int(length) > max_body_bytes:
            return json_error(TooLarge())
        return get_response(request)

    return handle
