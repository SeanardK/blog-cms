from features.identity.identity import Identity
from features.identity.models import Author


def remember_author(identity: Identity) -> Author:
    author, _ = Author.objects.update_or_create(id=identity.id, defaults={"name": identity.name})
    return author
