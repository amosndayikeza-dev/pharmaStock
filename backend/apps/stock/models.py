# ============================================================
# Modèles du module stock
# EntreeStock, SortieStock
# ============================================================
from django.conf import settings
from django.db import models

from apps.products.models import Fournisseur, Produit


# ============================================================
# Entrée de stock (approvisionnement)
# Incrémente Produit.stock_qty
# ============================================================
class EntreeStock(models.Model):
    quantity = models.PositiveIntegerField("quantité")
    unit_price = models.DecimalField(
        "prix unitaire", max_digits=10, decimal_places=2, default=0
    )
    date = models.DateTimeField("date", auto_now_add=True)
    note = models.TextField("note", blank=True)

    product = models.ForeignKey(
        Produit,
        on_delete=models.PROTECT,
        related_name="entrees",
        verbose_name="produit",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="entrees",
        verbose_name="opérateur",
    )
    supplier = models.ForeignKey(
        Fournisseur,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="entrees",
        verbose_name="fournisseur",
    )

    class Meta:
        db_table = "entree_stock"
        ordering = ["-date"]
        verbose_name = "entrée de stock"
        verbose_name_plural = "entrées de stock"

    def __str__(self):
        return f"IN #{self.id} — {self.product.code} × {self.quantity}"


# ============================================================
# Sortie de stock (vente, don, casse, péremption…)
# Décrémente Produit.stock_qty
# ============================================================
class SortieStock(models.Model):
    class Motif(models.TextChoices):
        VENTE = "VENTE", "Vente"
        DON = "DON", "Don"
        CASSE = "CASSE", "Casse"
        PEREMPTION = "PEREMPTION", "Péremption"
        AUTRE = "AUTRE", "Autre"

    quantity = models.PositiveIntegerField("quantité")
    reason = models.CharField(
        "motif", max_length=20, choices=Motif.choices, default=Motif.VENTE
    )
    date = models.DateTimeField("date", auto_now_add=True)
    note = models.TextField("note", blank=True)

    product = models.ForeignKey(
        Produit,
        on_delete=models.PROTECT,
        related_name="sorties",
        verbose_name="produit",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="sorties",
        verbose_name="opérateur",
    )

    class Meta:
        db_table = "sortie_stock"
        ordering = ["-date"]
        verbose_name = "sortie de stock"
        verbose_name_plural = "sorties de stock"

    def __str__(self):
        return f"OUT #{self.id} — {self.product.code} × {self.quantity} ({self.reason})"