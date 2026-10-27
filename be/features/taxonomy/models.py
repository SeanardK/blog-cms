from django.db import models
from django.db.models.functions import Lower


class Term(models.Model):
    name = models.CharField(max_length=60)
    slug = models.SlugField(max_length=220, unique=True)

    class Meta:
        abstract = True
        ordering = ["name", "id"]
        constraints = [models.UniqueConstraint(Lower("name"), name="%(class)s_name_unique")]

    def __str__(self) -> str:
        return self.name


class Category(Term):
    class Meta(Term.Meta):
        db_table = "categories"


class Tag(Term):
    class Meta(Term.Meta):
        db_table = "tags"
