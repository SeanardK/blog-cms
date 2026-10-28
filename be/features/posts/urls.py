from django.urls import path

from features.posts import views

urlpatterns = [
    path("posts", views.PostList.as_view()),
    path("posts/preview", views.PostPreview.as_view()),
    path("posts/<int:post_id>", views.PostDetail.as_view()),
]
