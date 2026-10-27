from django.db import models


class Status(models.TextChoices):
    DRAFT = "draft"
    IN_REVIEW = "in_review"
    PUBLISHED = "published"
    UNPUBLISHED = "unpublished"


class Post(models.Model):
    author = models.ForeignKey("identity.Author", on_delete=models.PROTECT, related_name="posts")
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    excerpt = models.CharField(max_length=300, blank=True)
    body = models.TextField(blank=True)
    cover_url = models.URLField(max_length=500, blank=True)
    category = models.ForeignKey(
        "taxonomy.Category", null=True, blank=True, on_delete=models.SET_NULL, related_name="posts"
    )
    tags = models.ManyToManyField("taxonomy.Tag", blank=True, related_name="posts", db_table="post_tags")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    review_note = models.CharField(max_length=1000, blank=True)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "posts"
        indexes = [
            models.Index(fields=["status", "-published_at"], name="posts_status_published"),
            models.Index(fields=["author", "-updated_at"], name="posts_author_updated"),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(status__in=Status.values), name="posts_status_known")
        ]

    def __str__(self) -> str:
        return self.title
