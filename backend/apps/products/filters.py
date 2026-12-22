# ============================================================
# Filtres de recherche du module products
# Utilisés par ProduitViewSet via DjangoFilterBackend
# ============================================================
from datetime import timedelta

from django.db.models import F
from django.utils import timezone
from django_filters import rest_framework as filters

from .models import Produit


# ============================================================
# Filtre de Produit :
#  - ?category=<id>          → catégorie
#  - ?supplier=<id>          → fournisseur
#  - ?is_active=true|false   → actif/inactif
#  - ?stock_status=<valeur>  → IN_STOCK | LOW_STOCK | EXPIRING | EXPIRED | INACTIVE
#  - ?search=<mot>           → cherche dans name + code (géré par SearchFilter)
# ============================================================
class ProduitFilter(filters.FilterSet):
    stock_status = filters.CharFilter(method="filter_stock_status")

    class Meta:
        model = Produit
        fields = ["category", "supplier", "is_active"]

    # ============================================================
    # Filtre calculé sur stock_status
    # ============================================================
    def filter_stock_status(self, queryset, name, value):
        today = timezone.now().date()
        if value == "EXPIRED":
            return queryset.filter(expiry_date__lt=today)
        if value == "EXPIRING":
            return queryset.filter(
                expiry_date__gte=today,
                expiry_date__lte=today + timedelta(days=90),
            )
        if value == "LOW_STOCK":
            return queryset.filter(stock_qty__lte=F("reorder_level"))
        if value == "INACTIVE":
            return queryset.filter(is_active=False)
        if value == "IN_STOCK":
            return queryset.filter(
                is_active=True, stock_qty__gt=F("reorder_level")
            )
        return queryset