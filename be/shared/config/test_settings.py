import os

os.environ.setdefault("DATABASE_URL", "postgresql://blog:blog@localhost:5437/blog")
os.environ.setdefault("DJANGO_SECRET_KEY", "test-only-secret-key-that-is-long-enough-for-django-checks")
os.environ.setdefault("ALLOWED_HOSTS", "testserver,localhost")
os.environ.setdefault("KEYCLOAK_ISSUER", "https://keycloak.test/realms/seanard-portfolio")

from shared.config.settings import *
