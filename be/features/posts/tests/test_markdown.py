import pytest

from features.posts.markdown import render_markdown
from features.posts.tests.helpers import posts_path


def test_renders_common_markdown():
    html = render_markdown(
        "# Heading\n\nSome **bold** text.\n\n- one\n\n```\n<b>code</b>\n```\n\n|a|\n|-|\n|1|"
    )

    assert "<h2>Heading</h2>" in html
    assert "<strong>bold</strong>" in html
    assert "<li>one</li>" in html
    assert "&lt;b&gt;code&lt;/b&gt;" in html
    assert "<table>" in html


@pytest.mark.parametrize(
    "body,forbidden",
    [
        ("<script>alert(1)</script>", "alert"),
        ('<img src="https://x.test/a.png" onerror="alert(1)">', "onerror"),
        ("[go](javascript:alert(1))", "javascript:"),
        ("![x](data:image/svg+xml;base64,AAAA)", "data:"),
        ("![x](http://x.test/a.png)", "http://x.test"),
        ('<iframe src="https://x.test"></iframe>', "iframe"),
        ('<p style="position:fixed">x</p>', "style"),
        ("<h1>Big</h1>", "<h1"),
    ],
)
def test_removes_anything_unsafe(body, forbidden):
    assert forbidden not in render_markdown(body)


def test_keeps_safe_links_and_images():
    html = render_markdown("[site](https://x.test) ![Alt](https://x.test/a.png)")

    assert 'rel="noopener noreferrer nofollow"' in html
    assert 'src="https://x.test/a.png"' in html
    assert 'alt="Alt"' in html


@pytest.mark.django_db
def test_previews_for_writers_only(author, anonymous, reader):
    path = f"{posts_path}/preview"

    shown = author.post(path, {"body": "**Hi**<script>x</script>"}, format="json")

    assert shown.json()["data"] == {"html": "<p><strong>Hi</strong></p>"}
    assert anonymous.post(path, {"body": "x"}, format="json").status_code == 401
    assert reader.post(path, {"body": "x"}, format="json").status_code == 403
    assert author.post(path, {}, format="json").status_code == 422
    assert author.post(path, {"body": "x" * 100_001}, format="json").status_code == 422
