# ============================================================
# Enregistrement des modèles products dans l'admin Django
# ============================================================
from django.contrib import admin

from .models import Categorie, Fournisseur, Produit


@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    list_display = ("name", "description")
    search_fields = ("name",)


@admin.register(Fournisseur)
class FournisseurAdmin(admin.ModelAdmin):
    list_display = ("name", "contact_name", "phone", "email", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "email")


@admin.register(Produit)
class ProduitAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "name",
        "category",
        "supplier",
        "stock_qty",
        "reorder_level",
        "expiry_date",
        "is_active",
    )
    list_filter = ("is_active", "category", "supplier")
    search_fields = ("code", "name")
    ordering = ("name",)