# ============================================================
# Tests des modèles products
# ============================================================
from datetime import timedelta

import pytest
from django.utils import timezone

from apps.products.models import Categorie, Fournisseur, Produit


@pytest.fixture
def categorie(db):
    return Categorie.objects.create(name="Antibiotiques")


@pytest.fixture
def fournisseur(db):
    return Fournisseur.objects.create(name="MedSupply")


@pytest.mark.django_db
def test_produit_est_perime(categorie, fournisseur):
    hier = timezone.now().date() - timedelta(days=1)
    p = Produit.objects.create(
        code="MED-001",
        name="Amoxicilline",
        unit_price=4.50,
        stock_qty=10,
        reorder_level=5,
        expiry_date=hier,
        category=categorie,
        supplier=fournisseur,
    )
    assert p.est_perime is True
    assert p.stock_status == "EXPIRED"


@pytest.mark.django_db
def test_produit_bientot_perime(categorie, fournisseur):
    dans_30 = timezone.now().date() + timedelta(days=30)
    p = Produit.objects.create(
        code="MED-002",
        name="Paracétamol",
        unit_price=2.10,
        stock_qty=20,
        reorder_level=5,
        expiry_date=dans_30,
        category=categorie,
        supplier=fournisseur,
    )
    assert p.est_bientot_perime is True
    assert p.est_perime is False
    assert p.stock_status == "EXPIRING"


@pytest.mark.django_db
def test_produit_stock_bas(categorie, fournisseur):
    p = Produit.objects.create(
        code="MED-003",
        name="Ibuprofène",
        unit_price=3.20,
        stock_qty=3,
        reorder_level=10,
        category=categorie,
        supplier=fournisseur,
    )
    assert p.est_stock_bas is True
    assert p.stock_status == "LOW_STOCK"


@pytest.mark.django_db
def test_produit_in_stock(categorie, fournisseur):
    p = Produit.objects.create(
        code="MED-004",
        name="Doliprane",
        unit_price=1.50,
        stock_qty=100,
        reorder_level=10,
        category=categorie,
        supplier=fournisseur,
    )
    assert p.est_stock_bas is False
    assert p.stock_status == "IN_STOCK"


@pytest.mark.django_db
def test_produit_inactive_priority(categorie, fournisseur):
    hier = timezone.now().date() - timedelta(days=1)
    p = Produit.objects.create(
        code="MED-005",
        name="Test",
        stock_qty=1,
        reorder_level=10,
        expiry_date=hier,
        is_active=False,
        category=categorie,
        supplier=fournisseur,
    )
    assert p.stock_status == "INACTIVE"