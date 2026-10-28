import pytest
from django.utils import timezone

from features.posts.tests.helpers import draft, force, posts_path, term

pytestmark = pytest.mark.django_db


def patch(client, post, **fields):
    return client.patch(f"{posts_path}/{post['id']}", fields, format="json")


def remove(client, post):
    return client.delete(f"{posts_path}/{post['id']}")


def test_changes_only_what_was_sent(author, editor):
    category = term(editor, "categories", "News")
    tag = term(editor, "tags", "Release")
    post = draft(author, "Before", body="kept", categoryId=category["id"], tagIds=[tag["id"]])

    saved = patch(author, post, excerpt="Short").json()["data"]
    cleared = patch(author, post, categoryId=None, tagIds=[]).json()["data"]

    assert (saved["title"], saved["body"], saved["excerpt"]) == ("Before", "kept", "Short")
    assert (saved["category"], saved["tags"]) == (category, [tag])
    assert (cleared["category"], cleared["tags"], cleared["excerpt"]) == (None, [], "Short")


def test_slug_follows_the_title_until_first_publish(author, editor):
    post = draft(author, "First name")

    renamed = patch(author, post, title="Second name").json()["data"]
    force(post["id"], published_at=timezone.now(), status="published")
    after = patch(editor, post, title="Third name").json()["data"]

    assert renamed["slug"] == "second-name"
    assert (after["title"], after["slug"]) == ("Third name", "second-name")


def test_keeps_the_slug_when_the_title_is_unchanged(author):
    first = draft(author, "Same")
    second = draft(author, "Same")
    remove(author, first)

    assert patch(author, second, title="Same", body="x").json()["data"]["slug"] == "same-2"


@pytest.mark.parametrize("status", ["in_review", "published", "unpublished"])
def test_authors_cannot_change_a_post_that_left_draft(author, editor, status):
    post = draft(author)
    force(post["id"], status=status)

    refused = [patch(author, post, title="Sneaky"), remove(author, post)]

    assert [response.status_code for response in refused] == [403, 403]
    assert patch(editor, post, title="Edited").json()["data"]["title"] == "Edited"
    assert remove(editor, post).status_code == 200


def test_authors_cannot_delete_a_draft_that_was_once_public(author, editor):
    post = draft(author)
    force(post["id"], published_at=timezone.now())

    assert patch(author, post, body="fine").status_code == 200
    assert remove(author, post).status_code == 403
    assert remove(editor, post).status_code == 200


def test_other_authors_see_nothing_to_change(author, other_author, anonymous, reader):
    post = draft(author, "Mine")

    assert patch(other_author, post, title="Theirs").status_code == 404
    assert remove(other_author, post).status_code == 404
    assert patch(anonymous, post, title="x").status_code == 401
    assert remove(reader, post).status_code == 403
    assert author.get(f"{posts_path}/{post['id']}").json()["data"]["title"] == "Mine"


def test_validates_changes_the_same_way(author):
    post = draft(author)

    assert patch(author, post, title="  ").status_code == 422
    assert patch(author, post, status="published").status_code == 422
    assert patch(author, post).status_code == 200
