from django.db import models


class Author(models.Model):
    id = models.CharField(primary_key=True, max_length=100)
    name = models.CharField(max_length=200)

    class Meta:
        db_table = "authors"

    def __str__(self) -> str:
        return self.name
