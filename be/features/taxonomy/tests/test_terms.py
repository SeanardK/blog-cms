import pytest

pytestmark = pytest.mark.django_db


@pytest.fixture(params=["/api/categories", "/api/tags"])
def path(request):
    return request.param


def create(client, path, name):
    return client.post(path, {"name": name}, format="json")


def test_lists_terms_by_name_without_signing_in(editor, anonymous, path):
    create(editor, path, "Zeta")
    create(editor, path, "  Alpha Notes ")

    response = anonymous.get(path)

    assert response.status_code == 200
    assert [(term["name"], term["slug"]) for term in response.json()["data"]] == [
        ("Alpha Notes", "alpha-notes"),
        ("Zeta", "zeta"),
    ]


def test_ignores_a_bad_token_when_reading(anonymous, path):
    anonymous.credentials(HTTP_AUTHORIZATION="Bearer expired")

    assert anonymous.get(path).status_code == 200


@pytest.mark.parametrize("who,status", [("anonymous", 401), ("reader", 403), ("author", 403)])
def test_only_editors_change_terms(request, editor, who, status, path):
    term = create(editor, path, "News").json()["data"]
    client = request.getfixturevalue(who)

    results = [
        create(client, path, "Other"),
        client.patch(f"{path}/{term['id']}", {"name": "Taken over"}, format="json"),
        client.delete(f"{path}/{term['id']}"),
    ]

    assert [result.status_code for result in results] == [status] * 3
    assert [item["name"] for item in editor.get(path).json()["data"]] == ["News"]


def test_refuses_a_name_already_used_in_any_case(editor, path):
    create(editor, path, "News")

    response = create(editor, path, "NEWS")

    assert (response.status_code, response.json()["code"]) == (409, "ERR_CONFLICT")


def test_gives_clashing_slugs_a_number(editor, path):
    create(editor, path, "C#")

    assert create(editor, path, "C++").json()["data"]["slug"] == "c-2"
    assert create(editor, path, "???").json()["data"]["slug"] == "term"


@pytest.mark.parametrize(
    "body,field",
    [
        ({}, "name"),
        ({"name": "   "}, "name"),
        ({"name": "x" * 61}, "name"),
        ({"name": "Fine", "slug": "chosen"}, "slug"),
    ],
)
def test_validates_input(editor, body, field, path):
    response = editor.post(path, body, format="json")

    assert response.status_code == 422
    assert field in response.json()["fields"]


def test_refuses_a_body_that_is_not_an_object(editor, path):
    assert editor.post(path, ["name"], format="json").status_code == 422
    assert editor.post(path, "{broken", content_type="application/json").status_code == 400


def test_renames_without_changing_the_slug_and_deletes(editor, path):
    term = create(editor, path, "News").json()["data"]

    renamed = editor.patch(f"{path}/{term['id']}", {"name": "Updates"}, format="json")
    removed = editor.delete(f"{path}/{term['id']}")

    assert renamed.json()["data"] == {"id": term["id"], "name": "Updates", "slug": "news"}
    assert removed.status_code == 200
    assert editor.delete(f"{path}/{term['id']}").status_code == 404
