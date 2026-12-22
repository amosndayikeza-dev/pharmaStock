# ============================================================
# Sérialiseurs du module stock
# ============================================================
from rest_framework import serializers

from .models import EntreeStock, SortieStock


# ============================================================
# Entrée — lecture
# ============================================================
class EntreeStockSerializer(serializers.ModelSerializer):
    product_code = serializers.CharField(source="product.code", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    user_username = serializers.CharField(source="user.username", read_only=True)
    supplier_name = serializers.CharField(
        source="supplier.name", read_only=True, allow_null=True
    )

    class Meta:
        model = EntreeStock
        fields = [
            "id",
            "product",
            "product_code",
            "product_name",
            "quantity",
            "unit_price",
            "date",
            "note",
            "user",
            "user_username",
            "supplier",
            "supplier_name",
        ]
        read_only_fields = ["date", "user"]


# ============================================================
# Entrée — création
# ============================================================
class EntreeStockCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = EntreeStock
        fields = ["product", "quantity", "unit_price", "supplier", "note"]


# ============================================================
# Sortie — lecture
# ============================================================
class SortieStockSerializer(serializers.ModelSerializer):
    product_code = serializers.CharField(source="product.code", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    user_username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = SortieStock
        fields = [
            "id",
            "product",
            "product_code",
            "product_name",
            "quantity",
            "reason",
            "date",
            "note",
            "user",
            "user_username",
        ]
        read_only_fields = ["date", "user"]


# ============================================================
# Sortie — création
# ============================================================
class SortieStockCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SortieStock
        fields = ["product", "quantity", "reason", "note"]