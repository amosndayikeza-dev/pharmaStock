# ============================================================
# Tests des endpoints products
# ============================================================
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.products.models import Categorie, Fournisseur, Produit

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin_user(db):
    return User.objects.create_superuser(
        username="admin", email="admin@example.com", password="adminpass123"
    )


@pytest.fixture
def gest_user(db):
    return User.objects.create_user(
        username="gest",
        email="gest@example.com",
        password="gestpass123",
        role=User.Role.GESTIONNAIRE,
    )


@pytest.fixture
def pharma_user(db):
    return User.objects.create_user(
        username="pharma",
        email="pharma@example.com",
        password="pharmapass123",
        role=User.Role.PHARMACIEN,
    )


def _login(api_client, username, password):
    r = api_client.post(
        "/api/auth/login/", {"username": username, "password": password}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    return r


@pytest.mark.django_db
def test_pharmacien_can_list_products(api_client, pharma_user):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/products/")
    assert r.status_code == 200


@pytest.mark.django_db
def test_pharmacien_cannot_create_product(api_client, pharma_user, db):
    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.post(
        "/api/products/",
        {
            "code": "X-001",
            "name": "Test",
            "unit_price": "1.00",
            "stock_qty": 5,
            "reorder_level": 2,
            "category": cat.id,
            "supplier": four.id,
        },
    )
    assert r.status_code == 403


@pytest.mark.django_db
def test_gestionnaire_can_create_product(api_client, gest_user, db):
    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    _login(api_client, "gest", "gestpass123")
    r = api_client.post(
        "/api/products/",
        {
            "code": "G-001",
            "name": "Test",
            "unit_price": "1.00",
            "stock_qty": 5,
            "reorder_level": 2,
            "category": cat.id,
            "supplier": four.id,
        },
    )
    assert r.status_code == 201
    assert Produit.objects.count() == 1


@pytest.mark.django_db
def test_admin_can_deactivate_product(api_client, admin_user, db):
    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    p = Produit.objects.create(
        code="A-001",
        name="Test",
        unit_price=1,
        stock_qty=5,
        reorder_level=2,
        category=cat,
        supplier=four,
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.patch(f"/api/products/{p.id}/deactivate/")
    assert r.status_code == 200
    p.refresh_from_db()
    assert p.is_active is False


@pytest.mark.django_db
def test_search_products_by_name(api_client, pharma_user, db):
    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    Produit.objects.create(
        code="A-001", name="Amoxicilline", unit_price=1, stock_qty=5,
        reorder_level=2, category=cat, supplier=four,
    )
    Produit.objects.create(
        code="P-001", name="Paracétamol", unit_price=1, stock_qty=5,
        reorder_level=2, category=cat, supplier=four,
    )
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/products/?search=amox")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["name"] == "Amoxicilline"


@pytest.mark.django_db
def test_filter_expired_products(api_client, pharma_user, db):
    from datetime import timedelta
    from django.utils import timezone

    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    Produit.objects.create(
        code="E-001", name="Périmé", unit_price=1, stock_qty=5,
        reorder_level=2, expiry_date=timezone.now().date() - timedelta(days=1),
        category=cat, supplier=four,
    )
    Produit.objects.create(
        code="N-001", name="Frais", unit_price=1, stock_qty=5,
        reorder_level=2, expiry_date=timezone.now().date() + timedelta(days=60),
        category=cat, supplier=four,
    )
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/products/?stock_status=EXPIRED")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["code"] == "E-001"


@pytest.mark.django_db
def test_destroy_not_allowed(api_client, admin_user, db):
    cat = Categorie.objects.create(name="Cat")
    four = Fournisseur.objects.create(name="Four")
    p = Produit.objects.create(
        code="A-001", name="Test", unit_price=1, stock_qty=5,
        reorder_level=2, category=cat, supplier=four,
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.delete(f"/api/products/{p.id}/")
    assert r.status_code == 405