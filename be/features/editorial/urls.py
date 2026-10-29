from django.urls import path

from features.editorial import views

urlpatterns = [
    path("posts/<int:post_id>/submit", views.submit_post),
    path("posts/<int:post_id>/return", views.return_post),
]
