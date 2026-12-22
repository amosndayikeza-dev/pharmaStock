# ============================================================
# Enregistrement des modèles stock dans l'admin Django
# ============================================================
from django.contrib import admin

from .models import EntreeStock, SortieStock


@admin.register(EntreeStock)
class EntreeStockAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "quantity", "unit_price", "date", "user", "supplier")
    list_filter = ("date", "supplier")
    search_fields = ("product__name", "product__code", "note")
    readonly_fields = ("date",)
    ordering = ("-date",)


@admin.register(SortieStock)
class SortieStockAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "quantity", "reason", "date", "user")
    list_filter = ("reason", "date")
    search_fields = ("product__name", "product__code", "note")
    readonly_fields = ("date",)
    ordering = ("-date",)