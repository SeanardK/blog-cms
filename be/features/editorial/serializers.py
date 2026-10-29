from rest_framework import serializers

from shared.http.serializers import StrictSerializer

note_message = "Use 1 to 1000 characters."


class ReturnInput(StrictSerializer):
    note = serializers.CharField(
        max_length=1000,
        error_messages={"required": note_message, "blank": note_message, "max_length": note_message},
    )
