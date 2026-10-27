import os

from shared.config.env import load_env

env = load_env(os.environ)

SECRET_KEY = env.secret_key
DEBUG = False
ALLOWED_HOSTS = env.allowed_hosts
ROOT_URLCONF = "shared.config.urls"
WSGI_APPLICATION = "shared.config.wsgi.application"
APPEND_SLASH = False
USE_TZ = True
TIME_ZONE = "UTC"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

INSTALLED_APPS: list[str] = [
    "features.identity",
    "features.taxonomy",
    "features.posts",
]

KEYCLOAK_ISSUER = env.keycloak_issuer
KEYCLOAK_JWKS_URL = env.keycloak_jwks_url
KEYCLOAK_AUDIENCE = env.keycloak_audience
KEYCLOAK_CLIENT_ID = env.keycloak_client_id
WRITE_RATE_LIMIT = env.write_rate_limit

MIDDLEWARE = [
    "shared.http.middleware.request_log",
    "django.middleware.security.SecurityMiddleware",
    "shared.http.middleware.body_limit",
    "django.middleware.common.CommonMiddleware",
]

REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "shared.http.errors.handle_exception",
    "UNAUTHENTICATED_USER": None,
    "DEFAULT_AUTHENTICATION_CLASSES": ["features.identity.authentication.KeycloakAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["features.identity.permissions.IsAuthor"],
    "DEFAULT_THROTTLE_CLASSES": ["shared.http.throttle.WriteThrottle"],
    "NUM_PROXIES": env.trust_proxy,
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
}

DATABASES = {
    "default": {
        **env.database,
        "CONN_MAX_AGE": 60,
        "CONN_HEALTH_CHECKS": True,
        "OPTIONS": {"connect_timeout": 5, "options": "-c statement_timeout=10000"},
    }
}

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"line": {"format": "%(asctime)s %(levelname)s %(name)s %(message)s"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "formatter": "line"}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
