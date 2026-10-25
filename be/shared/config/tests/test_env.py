import pytest
from django.core.exceptions import ImproperlyConfigured

from shared.config.env import load_env

required = {
    "DATABASE_URL": "postgresql://user:p%40ss@db:5433/blog",
    "DJANGO_SECRET_KEY": "secret",
    "KEYCLOAK_ISSUER": "https://sso.test/realms/demo",
}


def test_reads_database_url_and_derives_the_certificate_url():
    env = load_env(required)

    assert env.database["PASSWORD"] == "p@ss"
    assert (env.database["HOST"], env.database["PORT"], env.database["NAME"]) == ("db", "5433", "blog")
    assert env.keycloak_jwks_url == "https://sso.test/realms/demo/protocol/openid-connect/certs"
    assert env.keycloak_audience == "blog-api"


def test_names_every_missing_value():
    with pytest.raises(ImproperlyConfigured) as error:
        load_env({"TRUST_PROXY": "yes"})

    for name in ("DATABASE_URL", "DJANGO_SECRET_KEY", "KEYCLOAK_ISSUER", "TRUST_PROXY"):
        assert name in str(error.value)


def test_rejects_a_database_url_of_another_kind():
    with pytest.raises(ImproperlyConfigured):
        load_env({**required, "DATABASE_URL": "mysql://user@db/blog"})
