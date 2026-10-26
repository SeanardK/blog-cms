from collections.abc import Mapping
from typing import Any

from rest_framework import serializers

from shared.http.errors import Invalid


class StrictSerializer(serializers.Serializer):
    def to_internal_value(self, data: Any) -> Any:
        if not isinstance(data, Mapping):
            raise Invalid("Send a JSON object.")
        unknown = sorted(set(data) - set(self.fields))
        if unknown:
            raise Invalid(fields={str(name): "This field is not accepted." for name in unknown})
        return super().to_internal_value(data)


def validated(serializer: serializers.BaseSerializer) -> dict[str, Any]:
    serializer.is_valid(raise_exception=True)
    data: dict[str, Any] = serializer.validated_data
    return data
