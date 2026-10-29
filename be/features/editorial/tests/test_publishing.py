import pytest

from features.editorial.tests.test_review import act, status_of
from features.posts.tests.helpers import draft, force, posts_path

pytestmark = pytest.mark.django_db


def test_publishes_from_review_and_keeps_the_first_date(author, editor):
    post = draft(author, body="Ready.")
    act(author, post, "submit")

    first = act(editor, post, "publish").json()["data"]
    down = act(editor, post, "unpublish").json()["data"]
    again = act(editor, post, "publish").json()["data"]

    assert (first["status"], down["status"], again["status"]) == ("published", "unpublished", "published")
    assert first["publishedAt"] and again["publishedAt"] == first["publishedAt"]


def test_an_editor_may_publish_a_draft_directly_or_take_an_unpublished_one_back(author, editor):
    post = draft(author, body="Ready.")

    act(editor, post, "publish")
    act(editor, post, "unpublish")
    back = act(editor, post, "return", note="Update the figures.").json()["data"]

    assert (back["status"], back["reviewNote"]) == ("draft", "Update the figures.")
    assert author.patch(f"{posts_path}/{post['id']}", {"body": "New"}, format="json").status_code == 200


@pytest.mark.parametrize("who,expected", [("author", 403), ("anonymous", 401), ("reader", 403)])
def test_only_editors_publish_and_unpublish(request, author, editor, who, expected):
    client = request.getfixturevalue(who)
    post = draft(author, body="Ready.")
    act(author, post, "submit")

    assert act(client, post, "publish").status_code == expected
    assert status_of(editor, post) == "in_review"
    force(post["id"], status="published")
    assert act(client, post, "unpublish").status_code == expected
    assert status_of(editor, post) == "published"


@pytest.mark.parametrize(
    "status,action", [("published", "publish"), ("draft", "unpublish"), ("unpublished", "unpublish")]
)
def test_refuses_moves_from_the_wrong_status(author, editor, status, action):
    post = draft(author, body="Ready.")
    force(post["id"], status=status)

    assert act(editor, post, action).status_code == 409


def test_refuses_to_publish_an_empty_body(editor):
    post = draft(editor)

    assert act(editor, post, "publish").status_code == 422


def test_answers_not_found_for_a_missing_post(editor):
    assert editor.post(f"{posts_path}/999999/publish").status_code == 404
