from django.urls import path

from features.taxonomy import views

urlpatterns = [
    path("categories", views.category_list),
    path("categories/<int:term_id>", views.category_detail),
]
