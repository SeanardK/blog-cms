import logging
from typing import Any

from django.core.exceptions import RequestDataTooBig
from django.http import Http404, HttpRequest, JsonResponse
from rest_framework import exceptions
from rest_framework.response import Response

logger = logging.getLogger("http")


class ApiError(Exception):
    status = 500
    code = "ERR_INTERNAL"
    message = "Something went wrong."

    def __init__(self, message: str | None = None, fields: dict[str, str] | None = None) -> None:
        super().__init__(message or self.message)
        self.message = message or self.message
        self.fields = fields


class Unauthorized(ApiError):
    status, code, message = 401, "ERR_UNAUTHORIZED", "Sign in to continue."


class Forbidden(ApiError):
    status, code, message = 403, "ERR_FORBIDDEN", "You are not allowed to do that."


class NotFound(ApiError):
    status, code, message = 404, "ERR_NOT_FOUND", "Not found."


class Conflict(ApiError):
    status, code, message = 409, "ERR_CONFLICT", "That conflicts with the current state."


class TooLarge(ApiError):
    status, code, message = 413, "ERR_TOO_LARGE", "The request is too large."


class Invalid(ApiError):
    status, code, message = 422, "ERR_VALIDATION", "Check the highlighted fields."


class RateLimited(ApiError):
    status, code, message = 429, "ERR_RATE_LIMITED", "Too many requests. Try again shortly."


class Unavailable(ApiError):
    status, code, message = 503, "ERR_UNAVAILABLE", "The service is not ready."


def body_of(error: ApiError) -> dict[str, Any]:
    body: dict[str, Any] = {"message": error.message, "code": error.code}
    if error.fields:
        body["fields"] = error.fields
    return body


def first_message(detail: Any) -> str:
    if isinstance(detail, dict):
        return first_message(next(iter(detail.values())))
    if isinstance(detail, list):
        return first_message(next((item for item in detail if item), "Invalid value."))
    return str(detail)


def translate(error: Exception) -> ApiError:
    if isinstance(error, ApiError):
        return error
    if isinstance(error, RequestDataTooBig):
        return TooLarge()
    if isinstance(error, (Http404, exceptions.NotFound)):
        return NotFound()
    if isinstance(error, (exceptions.NotAuthenticated, exceptions.AuthenticationFailed)):
        return Unauthorized()
    if isinstance(error, exceptions.PermissionDenied):
        return Forbidden()
    if isinstance(error, exceptions.Throttled):
        return RateLimited()
    if isinstance(error, exceptions.ValidationError):
        detail = error.detail
        if isinstance(detail, dict):
            return Invalid(fields={str(name): first_message(value) for name, value in detail.items()})
        return Invalid(first_message(detail))
    if isinstance(error, exceptions.APIException):
        failure = ApiError(first_message(error.detail))
        failure.status, failure.code = error.status_code, "ERR_BAD_REQUEST"
        return failure
    logger.error("unhandled error", exc_info=error)
    return ApiError()


def handle_exception(error: Exception, context: dict[str, Any]) -> Response:
    failure = translate(error)
    response = Response(body_of(failure), status=failure.status)
    if failure.status == 401:
        response["WWW-Authenticate"] = "Bearer"
    return response


def json_error(error: ApiError) -> JsonResponse:
    return JsonResponse(body_of(error), status=error.status)


def not_found(request: HttpRequest, exception: Exception) -> JsonResponse:
    return json_error(NotFound())


def server_error(request: HttpRequest) -> JsonResponse:
    return json_error(ApiError())
