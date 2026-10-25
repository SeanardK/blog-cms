from django.db import DatabaseError, connection
from rest_framework.test import APIClient


def test_reports_healthy_when_the_database_answers(db):
    response = APIClient().get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"message": "Service is healthy.", "data": {"status": "ok"}}
    assert len(response["X-Request-Id"]) == 32


def test_reports_unavailable_without_leaking_the_reason(monkeypatch):
    def broken():
        raise DatabaseError("password authentication failed for user blog")

    monkeypatch.setattr(connection, "cursor", broken)
    response = APIClient().get("/api/health")

    assert response.status_code == 503
    assert response.json()["code"] == "ERR_UNAVAILABLE"
    assert "password" not in response.content.decode()


def test_answers_unknown_paths_and_methods_as_json():
    client = APIClient()

    missing = client.get("/api/nothing")
    wrong = client.delete("/api/health")

    assert (missing.status_code, missing.json()["code"]) == (404, "ERR_NOT_FOUND")
    assert (wrong.status_code, wrong.json()["code"]) == (405, "ERR_BAD_REQUEST")


def test_refuses_a_body_over_the_limit():
    response = APIClient().post("/api/health", data="x" * (256 * 1024 + 1), content_type="application/json")

    assert (response.status_code, response.json()["code"]) == (413, "ERR_TOO_LARGE")
