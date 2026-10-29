import pytest

from features.posts.tests.helpers import draft, force, posts_path

pytestmark = pytest.mark.django_db


def act(client, post, action, **body):
    return client.post(f"{posts_path}/{post['id']}/{action}", body, format="json")


def status_of(client, post):
    return client.get(f"{posts_path}/{post['id']}").json()["data"]["status"]


def test_an_author_submits_and_can_no_longer_edit(author):
    post = draft(author, body="Ready.")

    response = act(author, post, "submit")

    assert (response.status_code, response.json()["data"]["status"]) == (200, "in_review")
    assert author.patch(f"{posts_path}/{post['id']}", {"body": "x"}, format="json").status_code == 403


def test_an_editor_returns_it_with_a_note_that_clears_on_resubmit(author, editor):
    post = draft(author, body="Ready.")
    act(author, post, "submit")

    returned = act(editor, post, "return", note="  Add a source. ").json()["data"]
    again = act(author, post, "submit").json()["data"]

    assert (returned["status"], returned["reviewNote"]) == ("draft", "Add a source.")
    assert (again["status"], again["reviewNote"]) == ("in_review", "")


def test_refuses_to_submit_an_empty_body(author):
    post = draft(author, body="  \n ")

    response = act(author, post, "submit")

    assert response.status_code == 422
    assert "body" in response.json()["fields"]
    assert status_of(author, post) == "draft"


@pytest.mark.parametrize(
    "status,action",
    [("in_review", "submit"), ("published", "submit"), ("draft", "return"), ("published", "return")],
)
def test_refuses_moves_from_the_wrong_status(author, editor, status, action):
    post = draft(author, body="Ready.")
    force(post["id"], status=status)

    response = act(editor, post, action, **({"note": "n"} if action == "return" else {}))

    assert (response.status_code, response.json()["code"]) == (409, "ERR_CONFLICT")
    assert status_of(editor, post) == status


def test_only_the_owner_or_an_editor_may_submit(author, other_author, anonymous, reader):
    post = draft(author, body="Ready.")

    results = [act(client, post, "submit").status_code for client in (other_author, anonymous, reader)]

    assert results == [404, 401, 403]
    assert status_of(author, post) == "draft"


def test_authors_cannot_return_posts(author, anonymous):
    post = draft(author, body="Ready.")
    act(author, post, "submit")

    assert act(author, post, "return", note="mine").status_code == 403
    assert act(anonymous, post, "return", note="mine").status_code == 401
    assert status_of(author, post) == "in_review"


@pytest.mark.parametrize("body", [{}, {"note": " "}, {"note": "x" * 1001}, {"note": "n", "extra": 1}])
def test_validates_the_note(author, editor, body):
    post = draft(author, body="Ready.")
    act(author, post, "submit")

    assert editor.post(f"{posts_path}/{post['id']}/return", body, format="json").status_code == 422
