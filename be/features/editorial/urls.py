from django.urls import path

from features.editorial import views

urlpatterns = [
    path("posts/<int:post_id>/submit", views.submit_post),
    path("posts/<int:post_id>/return", views.return_post),
    path("posts/<int:post_id>/publish", views.publish_post),
    path("posts/<int:post_id>/unpublish", views.unpublish_post),
]
