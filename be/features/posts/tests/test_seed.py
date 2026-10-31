import pytest
from django.core.management import call_command

from features.posts.models import Post

pytestmark = pytest.mark.django_db


def test_seeds_labelled_content_once(anonymous):
    call_command("seed_demo")
    call_command("seed_demo")

    assert Post.objects.count() == 5
    assert all(post.title.startswith("Demo: ") for post in Post.objects.all())
    assert anonymous.get("/api/public/posts").json()["meta"]["total"] == 3
