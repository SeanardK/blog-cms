from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from features.identity.permissions import identity_of
from features.posts.markdown import render_markdown
from features.posts.outputs import post_detail, post_item
from features.posts.queries import find_post, visible_to
from features.posts.serializers import PostFilter, PostInput, PreviewInput
from features.posts.services import create_draft, delete_post, update_post
from shared.http.envelope import ok
from shared.http.pagination import paginate
from shared.http.serializers import validated


class PostList(APIView):
    def get(self, request: Request) -> Response:
        user = identity_of(request)
        asked = validated(PostFilter(data=request.query_params))
        posts = visible_to(user).order_by("-updated_at", "-id")
        if "status" in asked:
            posts = posts.filter(status=asked["status"])
        if asked.get("mine"):
            posts = posts.filter(author_id=user.id)
        page, meta = paginate(request, posts)
        return ok([post_item(post) for post in page], "Posts found.", meta=meta)

    def post(self, request: Request) -> Response:
        data = validated(PostInput(data=request.data))
        user = identity_of(request)
        created = create_draft(user, data)
        return ok(post_detail(find_post(user, created.pk)), "Draft created.", status=201)


class PostDetail(APIView):
    def get(self, request: Request, post_id: int) -> Response:
        return ok(post_detail(find_post(identity_of(request), post_id)), "Post found.")

    def patch(self, request: Request, post_id: int) -> Response:
        data = validated(PostInput(data=request.data, partial=True))
        user = identity_of(request)
        update_post(user, post_id, data)
        return ok(post_detail(find_post(user, post_id)), "Post saved.")

    def delete(self, request: Request, post_id: int) -> Response:
        delete_post(identity_of(request), post_id)
        return ok(None, "Post deleted.")


class PostPreview(APIView):
    def post(self, request: Request) -> Response:
        data = validated(PreviewInput(data=request.data))
        return ok({"html": render_markdown(data["body"])}, "Preview ready.")
