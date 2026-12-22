# ============================================================
# Modèles du module products
# Categorie, Fournisseur, Produit
# ============================================================
from datetime import timedelta

from django.db import models
from django.utils import timezone


# ============================================================
# Catégorie de produits (médicaments, consommables, etc.)
# ============================================================
class Categorie(models.Model):
    name = models.CharField("nom", max_length=100, unique=True)
    description = models.TextField("description", blank=True)

    class Meta:
        db_table = "categorie"
        ordering = ["name"]
        verbose_name = "catégorie"
        verbose_name_plural = "catégories"

    def __str__(self):
        return self.name


# ============================================================
# Fournisseur d'un produit
# ============================================================
class Fournisseur(models.Model):
    name = models.CharField("nom", max_length=150)
    contact_name = models.CharField("personne de contact", max_length=150, blank=True)
    phone = models.CharField("téléphone", max_length=30, blank=True)
    email = models.EmailField("adresse e-mail", blank=True)
    address = models.TextField("adresse", blank=True)
    is_active = models.BooleanField("actif", default=True)

    class Meta:
        db_table = "fournisseur"
        ordering = ["name"]
        verbose_name = "fournisseur"
        verbose_name_plural = "fournisseurs"

    def __str__(self):
        return self.name


# ============================================================
# Produit pharmaceutique
# ============================================================
class Produit(models.Model):
    code = models.CharField("code", max_length=50, unique=True)
    name = models.CharField("nom", max_length=200)
    description = models.TextField("description", blank=True)
    unit_price = models.DecimalField(
        "prix unitaire", max_digits=10, decimal_places=2, default=0
    )
    stock_qty = models.PositiveIntegerField("quantité en stock", default=0)
    reorder_level = models.PositiveIntegerField("seuil d'alerte", default=0)
    expiry_date = models.DateField("date de péremption", null=True, blank=True)
    is_active = models.BooleanField("actif", default=True)
    created_at = models.DateTimeField("créé le", auto_now_add=True)
    updated_at = models.DateTimeField("mis à jour le", auto_now=True)

    category = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name="produits",
        verbose_name="catégorie",
    )
    supplier = models.ForeignKey(
        Fournisseur,
        on_delete=models.PROTECT,
        related_name="produits",
        verbose_name="fournisseur",
    )

    class Meta:
        db_table = "produit"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["name"]),
            models.Index(fields=["expiry_date"]),
            models.Index(fields=["category"]),
        ]
        verbose_name = "produit"
        verbose_name_plural = "produits"

    def __str__(self):
        return f"{self.code} — {self.name}"

    # ============================================================
    # Propriétés calculées (jamais stockées en base)
    # ============================================================

    @property
    def est_perime(self):
        # Le produit est périmé si sa date est strictement passée
        return bool(
            self.expiry_date and self.expiry_date < timezone.now().date()
        )

    @property
    def est_bientot_perime(self):
        # Péremption dans les 90 jours (inclus), hors produits déjà périmés
        if not self.expiry_date:
            return False
        today = timezone.now().date()
        return today <= self.expiry_date <= today + timedelta(days=90)

    @property
    def est_stock_bas(self):
        # Stock inférieur ou égal au seuil d'alerte
        return self.stock_qty <= self.reorder_level

    @property
    def stock_status(self):
        # Statut agrégé pour l'UI (badge couleur)
        if not self.is_active:
            return "INACTIVE"
        if self.est_perime:
            return "EXPIRED"
        if self.est_stock_bas:
            return "LOW_STOCK"
        if self.est_bientot_perime:
            return "EXPIRING"
        return "IN_STOCK"