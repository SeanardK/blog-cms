from django.db import IntegrityError, transaction

from features.taxonomy.models import Term
from shared.http.errors import Conflict, NotFound
from shared.slugs import unique_slug

taken = "That name is already used."


def create_term(model: type[Term], name: str) -> Term:
    term = model(name=name, slug=unique_slug(model, name, "term"))
    save(term)
    return term


def rename_term(model: type[Term], term_id: int, name: str) -> Term:
    term = find_term(model, term_id)
    term.name = name
    save(term)
    return term


def delete_term(model: type[Term], term_id: int) -> None:
    find_term(model, term_id).delete()


def find_term(model: type[Term], term_id: int) -> Term:
    term = model._default_manager.filter(pk=term_id).first()
    if term is None:
        raise NotFound()
    return term


def save(term: Term) -> None:
    try:
        with transaction.atomic():
            term.save()
    except IntegrityError as error:
        raise Conflict(taken) from error
