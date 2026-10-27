from django.db import models
from rest_framework import serializers
from rest_framework.request import Request

from shared.http.serializers import validated


class PageInput(serializers.Serializer):
    page = serializers.IntegerField(min_value=1, max_value=100_000, default=1)
    limit = serializers.IntegerField(min_value=1, default=20)


def paginate[T: models.Model](
    request: Request, queryset: models.QuerySet[T]
) -> tuple[list[T], dict[str, int]]:
    asked = validated(PageInput(data=request.query_params))
    page, limit = asked["page"], min(asked["limit"], 100)
    start = (page - 1) * limit
    meta = {"page": page, "limit": limit, "total": queryset.count()}
    return list(queryset[start : start + limit]), meta
