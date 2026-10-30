from django.urls import path

from features.posts import public, views

urlpatterns = [
    path("public/posts", public.public_list),
    path("public/posts/<slug:slug>", public.public_detail),
    path("public/slugs", public.public_slugs),
    path("posts", views.PostList.as_view()),
    path("posts/preview", views.PostPreview.as_view()),
    path("posts/<int:post_id>", views.PostDetail.as_view()),
]
