from datetime import timedelta

import pytest
from django.utils import timezone

from features.posts.tests.helpers import draft, force, term

pytestmark = pytest.mark.django_db

path = "/api/public/posts"


def publish(client, title, minutes_ago=0, **fields):
    post = draft(client, title, **{"body": "Body.", **fields})
    force(post["id"], status="published", published_at=timezone.now() - timedelta(minutes=minutes_ago))
    return post


def test_lists_only_published_articles_newest_first(editor, anonymous):
    publish(editor, "Older", minutes_ago=10)
    publish(editor, "Newer")
    draft(editor, "Hidden draft", body="x")
    for status in ("in_review", "unpublished"):
        force(publish(editor, status)["id"], status=status)

    response = anonymous.get(path).json()

    assert [item["title"] for item in response["data"]] == ["Newer", "Older"]
    assert response["meta"]["total"] == 2
    assert response["data"][0]["author"] == {"name": "Demo Eka"}
    assert "id" not in response["data"][0] and "body" not in response["data"][0]


def test_estimates_reading_time_and_counts_articles_per_section(editor, anonymous):
    category = term(editor, "categories", "News")
    publish(editor, "Long", body="word " * 441, categoryId=category["id"])
    publish(editor, "Short", minutes_ago=5, categoryId=category["id"])
    draft(editor, "Unseen", categoryId=category["id"])

    minutes = [item["readMinutes"] for item in anonymous.get(path).json()["data"]]
    sections = anonymous.get("/api/categories").json()["data"]

    assert minutes == [3, 1]
    assert sections == [{**category, "articles": 2}]


def test_filters_by_category_and_tag(editor, anonymous):
    category = term(editor, "categories", "News")
    tag = term(editor, "tags", "Release")
    publish(editor, "Match", categoryId=category["id"], tagIds=[tag["id"]])
    publish(editor, "Other")

    def titles(query):
        return [item["title"] for item in anonymous.get(path + query).json()["data"]]

    assert titles("?category=news") == ["Match"]
    assert titles("?tag=release") == ["Match"]
    assert titles("?category=missing") == []


def test_fills_an_empty_excerpt_from_the_body(editor, anonymous):
    publish(editor, "Long", body="# Title\n\nFish & chips " + "word " * 100)
    publish(editor, "Own", excerpt="Chosen summary")

    items = {item["title"]: item["excerpt"] for item in anonymous.get(path).json()["data"]}

    assert items["Long"].startswith("Title Fish & chips word")
    assert items["Long"].endswith("word...") and len(items["Long"]) <= 203
    assert items["Own"] == "Chosen summary"


def test_shows_one_article_with_safe_html(editor, anonymous):
    post = publish(editor, "Read me", body="**Hi** <script>x()</script>")

    data = anonymous.get(f"{path}/{post['slug']}").json()["data"]

    assert data["html"].strip() == "<p><strong>Hi</strong> </p>"
    assert data["publishedAt"]


@pytest.mark.parametrize("status", ["draft", "in_review", "unpublished"])
def test_hides_anything_not_published_even_from_editors(editor, status):
    post = publish(editor, "Secret")
    force(post["id"], status=status)

    assert editor.get(f"{path}/{post['slug']}").status_code == 404


def test_lists_slugs_for_the_sitemap(editor, anonymous):
    publish(editor, "Listed")
    draft(editor, "Not listed")

    assert [row["slug"] for row in anonymous.get("/api/public/slugs").json()["data"]] == ["listed"]


def test_is_read_only(editor, anonymous):
    assert anonymous.post(path, {}, format="json").status_code == 405


def test_gives_a_summary_only_when_the_writer_wrote_one(editor, anonymous):
    filled = publish(editor, "Filled", excerpt="Chosen summary")
    empty = publish(editor, "Empty")

    def article(post):
        return anonymous.get(f"{path}/{post['slug']}").json()["data"]

    assert article(filled)["summary"] == "Chosen summary"
    assert (article(empty)["summary"], article(empty)["excerpt"]) == ("", "Body.")
