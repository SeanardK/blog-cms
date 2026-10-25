import logging

from django.db import DatabaseError, connection
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from shared.http.envelope import ok
from shared.http.errors import Unavailable

logger = logging.getLogger("health")


@api_view(["GET"])
def health(request: Request) -> Response:
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError as error:
        logger.warning("database unreachable: %s", type(error).__name__)
        raise Unavailable() from error
    return ok({"status": "ok"}, "Service is healthy.")
