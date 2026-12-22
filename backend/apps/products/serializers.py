# ============================================================
# Sérialiseurs du module products
# ============================================================
from rest_framework import serializers

from .models import Categorie, Fournisseur, Produit


# ============================================================
# Catégorie
# ============================================================
class CategorieSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(
        source="produits.count", read_only=True
    )

    class Meta:
        model = Categorie
        fields = ["id", "name", "description", "product_count"]


# ============================================================
# Fournisseur
# ============================================================
class FournisseurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Fournisseur
        fields = [
            "id",
            "name",
            "contact_name",
            "phone",
            "email",
            "address",
            "is_active",
        ]


# ============================================================
# Produit — lecture (inclut champs calculés pour l'UI)
# ============================================================
class ProduitSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)
    est_perime = serializers.BooleanField(read_only=True)
    est_bientot_perime = serializers.BooleanField(read_only=True)
    est_stock_bas = serializers.BooleanField(read_only=True)
    stock_status = serializers.CharField(read_only=True)

    class Meta:
        model = Produit
        fields = [
            "id",
            "code",
            "name",
            "description",
            "unit_price",
            "stock_qty",
            "reorder_level",
            "expiry_date",
            "is_active",
            "created_at",
            "updated_at",
            "category",
            "category_name",
            "supplier",
            "supplier_name",
            "est_perime",
            "est_bientot_perime",
            "est_stock_bas",
            "stock_status",
        ]


# ============================================================
# Produit — création
# ============================================================
class ProduitCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produit
        fields = [
            "code",
            "name",
            "description",
            "unit_price",
            "stock_qty",
            "reorder_level",
            "expiry_date",
            "category",
            "supplier",
        ]


# ============================================================
# Produit — mise à jour (le stock n'est pas modifiable ici :
# il évolue uniquement via les mouvements de stock)
# ============================================================
class ProduitUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produit
        fields = [
            "name",
            "description",
            "unit_price",
            "reorder_level",
            "expiry_date",
            "category",
            "supplier",
        ]