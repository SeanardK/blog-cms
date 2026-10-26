from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

roles_known = ("author", "editor")


@dataclass(frozen=True)
class Identity:
    id: str
    name: str
    roles: frozenset[str]
    is_authenticated: bool = True

    @property
    def is_editor(self) -> bool:
        return "editor" in self.roles

    @property
    def is_author(self) -> bool:
        return self.is_editor or "author" in self.roles


def identity_from(claims: Mapping[str, Any], client_id: str) -> Identity:
    access = claims.get("resource_access")
    client = access.get(client_id) if isinstance(access, dict) else None
    granted = client.get("roles") if isinstance(client, dict) else None
    roles = frozenset(role for role in roles_known if isinstance(granted, list) and role in granted)
    name = claims.get("name") or claims.get("preferred_username") or "Unnamed"
    return Identity(id=str(claims["sub"]), name=str(name)[:200], roles=roles)
