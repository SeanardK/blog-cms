from django.urls import URLPattern, URLResolver, path

from shared.http.health import health

handler404 = "shared.http.errors.not_found"
handler500 = "shared.http.errors.server_error"

urlpatterns: list[URLPattern | URLResolver] = [
    path("api/health", health),
]
