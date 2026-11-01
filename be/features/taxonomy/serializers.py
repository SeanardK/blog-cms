from rest_framework import serializers

from shared.http.serializers import StrictSerializer

name_message = "Use 1 to 60 characters."


class TermInput(StrictSerializer):
    name = serializers.CharField(
        max_length=60,
        error_messages={
            "required": name_message,
            "blank": name_message,
            "max_length": name_message,
        },
    )


class TermOutput(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    slug = serializers.CharField()


class CategoryOutput(TermOutput):
    articles = serializers.IntegerField()
