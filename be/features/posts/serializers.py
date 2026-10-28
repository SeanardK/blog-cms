from django.core.validators import URLValidator
from rest_framework import serializers

from shared.http.serializers import StrictSerializer

title_message = "Use 1 to 200 characters."
https_url = URLValidator(schemes=["https"], message="Use an https address.")
largest_id = 2**62


class PostInput(StrictSerializer):
    title = serializers.CharField(
        max_length=200,
        error_messages={"required": title_message, "blank": title_message, "max_length": title_message},
    )
    body = serializers.CharField(required=False, allow_blank=True, max_length=100_000, trim_whitespace=False)
    excerpt = serializers.CharField(required=False, allow_blank=True, max_length=300)
    coverUrl = serializers.CharField(required=False, allow_blank=True, max_length=500, validators=[https_url])
    categoryId = serializers.IntegerField(required=False, allow_null=True, min_value=1, max_value=largest_id)
    tagIds = serializers.ListField(
        required=False,
        child=serializers.IntegerField(min_value=1, max_value=largest_id),
        max_length=10,
    )


class PostFilter(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=["draft", "in_review", "published", "unpublished"], required=False
    )
    mine = serializers.BooleanField(default=False)


class PreviewInput(StrictSerializer):
    body = serializers.CharField(allow_blank=True, max_length=100_000, trim_whitespace=False)
