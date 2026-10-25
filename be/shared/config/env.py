from collections.abc import Mapping
from dataclasses import dataclass
from urllib.parse import unquote, urlsplit

from django.core.exceptions import ImproperlyConfigured


@dataclass(frozen=True)
class Env:
    database: dict[str, str]
    secret_key: str
    allowed_hosts: list[str]
    keycloak_issuer: str
    keycloak_jwks_url: str
    keycloak_audience: str
    keycloak_client_id: str
    trust_proxy: int
    write_rate_limit: int


def parse_database_url(url: str) -> dict[str, str]:
    parts = urlsplit(url)
    if parts.scheme not in ("postgresql", "postgres") or not parts.path.strip("/"):
        raise ImproperlyConfigured("DATABASE_URL must look like postgresql://user:password@host:port/name")
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": parts.path.strip("/"),
        "USER": unquote(parts.username or ""),
        "PASSWORD": unquote(parts.password or ""),
        "HOST": parts.hostname or "",
        "PORT": str(parts.port or 5432),
    }


def load_env(source: Mapping[str, str]) -> Env:
    problems: list[str] = []

    def text(name: str, fallback: str | None = None) -> str:
        value = source.get(name) or fallback
        if value is None:
            problems.append(f"{name} is required")
        return value or ""

    def whole(name: str, fallback: int) -> int:
        value = source.get(name) or str(fallback)
        if not value.isdigit():
            problems.append(f"{name} must be a whole number")
            return fallback
        return int(value)

    database_url = text("DATABASE_URL")
    issuer = text("KEYCLOAK_ISSUER")
    env_values = {
        "secret_key": text("DJANGO_SECRET_KEY"),
        "allowed_hosts": [host.strip() for host in text("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")],
        "keycloak_issuer": issuer,
        "keycloak_jwks_url": text("KEYCLOAK_JWKS_URL", f"{issuer}/protocol/openid-connect/certs"),
        "keycloak_audience": text("KEYCLOAK_AUDIENCE", "blog-api"),
        "keycloak_client_id": text("KEYCLOAK_CLIENT_ID", "blog-web"),
        "trust_proxy": whole("TRUST_PROXY", 0),
        "write_rate_limit": whole("WRITE_RATE_LIMIT", 60),
    }
    if problems:
        raise ImproperlyConfigured("Invalid environment. " + "; ".join(problems))
    return Env(database=parse_database_url(database_url), **env_values)  # type: ignore[arg-type]
