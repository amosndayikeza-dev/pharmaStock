# ============================================================
# Routes du module stock
# Montées sous /api/ dans config/urls.py
# ============================================================
from django.urls import path

from .views import (
    EntreeStockListCreateView,
    SortieStockListCreateView,
    StockMovementListView,
)

urlpatterns = [
    path("stock/in/", EntreeStockListCreateView.as_view(), name="stock-in"),
    path("stock/out/", SortieStockListCreateView.as_view(), name="stock-out"),
    path(
        "stock/movements/",
        StockMovementListView.as_view(),
        name="stock-movements",
    ),
]