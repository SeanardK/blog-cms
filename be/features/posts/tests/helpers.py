from features.posts.models import Post

posts_path = "/api/posts"


def draft(client, title="Demo title", **fields):
    response = client.post(posts_path, {"title": title, **fields}, format="json")
    assert response.status_code == 201, response.json()
    return response.json()["data"]


def term(client, kind, name):
    return client.post(f"/api/{kind}", {"name": name}, format="json").json()["data"]


def force(post_id, **fields):
    Post.objects.filter(pk=post_id).update(**fields)
