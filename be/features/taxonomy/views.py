from django.db.models import Count, Q
from rest_framework.permissions import SAFE_METHODS, AllowAny, BasePermission
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from features.identity.permissions import IsEditor
from features.taxonomy.models import Category, Tag, Term
from features.taxonomy.serializers import CategoryOutput, TermInput, TermOutput
from features.taxonomy.services import create_term, delete_term, rename_term
from shared.http.envelope import ok
from shared.http.serializers import validated


class TermView(APIView):
    model: type[Term] = Category
    one = ""
    many = ""

    def get_authenticators(self):  # type: ignore[no-untyped-def]
        return [] if self.request.method in SAFE_METHODS else super().get_authenticators()

    def get_permissions(self) -> list[BasePermission]:
        return [AllowAny()] if self.request.method in SAFE_METHODS else [IsEditor()]


class TermList(TermView):
    def get(self, request: Request) -> Response:
        terms = self.model._default_manager.all()
        if self.model is Category:
            published = Count("posts", filter=Q(posts__status="published"))
            counted = terms.annotate(articles=published).order_by("name", "id")
            return ok(CategoryOutput(counted, many=True).data, f"{self.many} found.")
        return ok(TermOutput(terms, many=True).data, f"{self.many} found.")

    def post(self, request: Request) -> Response:
        data = validated(TermInput(data=request.data))
        term = create_term(self.model, data["name"])
        return ok(TermOutput(term).data, f"{self.one} created.", status=201)


class TermDetail(TermView):
    def patch(self, request: Request, term_id: int) -> Response:
        data = validated(TermInput(data=request.data))
        term = rename_term(self.model, term_id, data["name"])
        return ok(TermOutput(term).data, f"{self.one} renamed.")

    def delete(self, request: Request, term_id: int) -> Response:
        delete_term(self.model, term_id)
        return ok(None, f"{self.one} deleted.")


category_list = TermList.as_view(model=Category, one="Category", many="Categories")
category_detail = TermDetail.as_view(model=Category, one="Category", many="Categories")
tag_list = TermList.as_view(model=Tag, one="Tag", many="Tags")
tag_detail = TermDetail.as_view(model=Tag, one="Tag", many="Tags")
