# ============================================================
# Vues REST du module stock
# ============================================================
from rest_framework import generics, status
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend

from apps.accounts.permissions import IsGestionnaireOrAdmin, IsPharmacienOrHigher

from .models import EntreeStock, SortieStock
from .serializers import (
    EntreeStockCreateSerializer,
    EntreeStockSerializer,
    SortieStockCreateSerializer,
    SortieStockSerializer,
)
from .services import record_stock_in, record_stock_out


# ============================================================
# /api/stock/in/
#   GET  : liste paginée des entrées (tout authentifié)
#   POST : création d'une entrée (gestionnaire ou admin)
# ============================================================
class EntreeStockListCreateView(generics.ListCreateAPIView):
    queryset = EntreeStock.objects.select_related(
        "product", "user", "supplier"
    ).order_by("-date")
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["product", "supplier", "user"]
    search_fields = ["product__name", "product__code", "note"]
    ordering_fields = ["date", "quantity"]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return EntreeStockCreateSerializer
        return EntreeStockSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsGestionnaireOrAdmin()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = EntreeStockCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        supplier = data.get("supplier")
        entry = record_stock_in(
            actor=request.user,
            product_id=data["product"].id,
            quantity=data["quantity"],
            unit_price=data.get("unit_price", 0),
            supplier_id=supplier.id if supplier else None,
            note=data.get("note", ""),
        )
        return Response(
            EntreeStockSerializer(entry).data, status=status.HTTP_201_CREATED
        )


# ============================================================
# /api/stock/out/
#   GET  : liste paginée des sorties (tout authentifié)
#   POST : création d'une sortie (pharmacien ou plus)
# ============================================================
class SortieStockListCreateView(generics.ListCreateAPIView):
    queryset = SortieStock.objects.select_related("product", "user").order_by("-date")
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["product", "reason", "user"]
    search_fields = ["product__name", "product__code", "note"]
    ordering_fields = ["date", "quantity"]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return SortieStockCreateSerializer
        return SortieStockSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsPharmacienOrHigher()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        serializer = SortieStockCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        exit_record = record_stock_out(
            actor=request.user,
            product_id=data["product"].id,
            quantity=data["quantity"],
            reason=data.get("reason", "VENTE"),
            note=data.get("note", ""),
        )
        return Response(
            SortieStockSerializer(exit_record).data, status=status.HTTP_201_CREATED
        )


# ============================================================
# /api/stock/movements/
#   GET : vue unifiée entrées + sorties, filtrable
#   ?type=IN|OUT  ?product=<id>  ?user=<id>
#   ?date_from=YYYY-MM-DD  ?date_to=YYYY-MM-DD
# ============================================================
class StockMovementListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = EntreeStock.objects.select_related("product", "user", "supplier")
        exits = SortieStock.objects.select_related("product", "user")

        product_id = request.query_params.get("product")
        if product_id:
            entries = entries.filter(product_id=product_id)
            exits = exits.filter(product_id=product_id)

        user_id = request.query_params.get("user")
        if user_id:
            entries = entries.filter(user_id=user_id)
            exits = exits.filter(user_id=user_id)

        type_filter = (request.query_params.get("type") or "").upper()
        if type_filter == "IN":
            exits = exits.none()
        elif type_filter == "OUT":
            entries = entries.none()

        date_from = request.query_params.get("date_from")
        if date_from:
            entries = entries.filter(date__gte=date_from)
            exits = exits.filter(date__gte=date_from)

        date_to = request.query_params.get("date_to")
        if date_to:
            entries = entries.filter(date__lte=date_to)
            exits = exits.filter(date__lte=date_to)

        combined = []
        for e in entries:
            payload = EntreeStockSerializer(e).data
            payload["type"] = "IN"
            combined.append((e.date, payload))
        for s in exits:
            payload = SortieStockSerializer(s).data
            payload["type"] = "OUT"
            combined.append((s.date, payload))

        combined.sort(key=lambda item: item[0], reverse=True)
        results = [item[1] for item in combined]

        paginator = PageNumberPagination()
        paginator.page_size = 20
        page = paginator.paginate_queryset(results, request)
        return paginator.get_paginated_response(page)