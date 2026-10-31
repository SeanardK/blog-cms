from typing import Any

from django.core.management.base import BaseCommand

from features.posts.seed import seed_demo


class Command(BaseCommand):
    help = "Add labelled demo content when there are no posts."

    def handle(self, *args: Any, **options: Any) -> None:
        self.stdout.write("Demo content added." if seed_demo() else "Posts exist, nothing added.")
