import pytest

from features.posts.tests.helpers import draft, posts_path, term

pytestmark = pytest.mark.django_db


def test_creates_a_draft_owned_by_the_caller(author, editor):
    category = term(editor, "categories", "News")
    tag = term(editor, "tags", "Release")

    post = draft(
        author,
        "  Hello, World!  ",
        body="  Indented code\n",
        categoryId=category["id"],
        tagIds=[tag["id"]],
        coverUrl="https://images.example.test/cover.jpg",
    )

    assert (post["title"], post["slug"], post["status"]) == ("Hello, World!", "hello-world", "draft")
    assert post["author"] == {"id": "user-ana", "name": "Demo Ana"}
    assert post["body"] == "  Indented code\n"
    assert post["category"] == category
    assert post["tags"] == [tag]
    assert post["publishedAt"] is None


def test_numbers_clashing_slugs(author):
    slugs = [draft(author, title)["slug"] for title in ["Same", "same", "SAME", "!!!"]]

    assert slugs == ["same", "same-2", "same-3", "post"]


@pytest.mark.parametrize("who,status", [("anonymous", 401), ("reader", 403)])
def test_needs_a_writing_role(request, who, status):
    client = request.getfixturevalue(who)

    created = client.post(posts_path, {"title": "Nope"}, format="json")

    assert created.status_code == status
    assert client.get(posts_path).status_code == status


@pytest.mark.parametrize(
    "body,field",
    [
        ({}, "title"),
        ({"title": " "}, "title"),
        ({"title": "x" * 201}, "title"),
        ({"title": "T", "excerpt": "x" * 301}, "excerpt"),
        ({"title": "T", "body": "x" * 100_001}, "body"),
        ({"title": "T", "coverUrl": "http://images.example.test/a.jpg"}, "coverUrl"),
        ({"title": "T", "coverUrl": "javascript:alert(1)"}, "coverUrl"),
        ({"title": "T", "categoryId": 999}, "categoryId"),
        ({"title": "T", "tagIds": [999]}, "tagIds"),
        ({"title": "T", "tagIds": list(range(1, 12))}, "tagIds"),
        ({"title": "T", "status": "published"}, "status"),
        ({"title": "T", "slug": "chosen"}, "slug"),
    ],
)
def test_validates_input(author, body, field):
    response = author.post(posts_path, body, format="json")

    assert response.status_code == 422, response.json()
    assert field in response.json()["fields"]
    assert author.get(posts_path).json()["meta"]["total"] == 0


def test_authors_see_their_own_posts_and_editors_see_all(author, other_author, editor):
    mine = draft(author, "Mine")
    theirs = draft(other_author, "Theirs")
    own = draft(editor, "Editor note")

    def titles(client, query=""):
        return [item["title"] for item in client.get(posts_path + query).json()["data"]]

    assert titles(author) == ["Mine"]
    assert titles(editor) == ["Editor note", "Theirs", "Mine"]
    assert titles(editor, "?mine=true") == [own["title"]]
    assert author.get(f"{posts_path}/{theirs['id']}").status_code == 404
    assert editor.get(f"{posts_path}/{mine['id']}").status_code == 200


def test_pages_and_filters_the_list(author):
    for number in range(3):
        draft(author, f"Post {number}")

    page = author.get(f"{posts_path}?limit=2&page=2").json()
    published = author.get(f"{posts_path}?status=published").json()

    assert [item["title"] for item in page["data"]] == ["Post 0"]
    assert page["meta"] == {"page": 2, "limit": 2, "total": 3}
    assert published["data"] == []
    assert author.get(f"{posts_path}?limit=500").json()["meta"]["limit"] == 100


@pytest.mark.parametrize("query", ["status=archived", "page=0", "limit=abc", "page=999999999"])
def test_refuses_unknown_query_values(author, query):
    assert author.get(f"{posts_path}?{query}").status_code == 422
