from django.urls import URLPattern, URLResolver, include, path

from features.identity.views import me
from shared.http.health import health

handler404 = "shared.http.errors.not_found"
handler500 = "shared.http.errors.server_error"

urlpatterns: list[URLPattern | URLResolver] = [
    path("api/health", health),
    path("api/me", me),
    path("api/", include("features.taxonomy.urls")),
    path("api/", include("features.posts.urls")),
    path("api/", include("features.editorial.urls")),
]
