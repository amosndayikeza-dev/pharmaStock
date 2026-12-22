# ============================================================
# Tests du module stock
# ============================================================
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.audit.models import AuditLog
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


@pytest.fixture
def consultant_user(db):
    return User.objects.create_user(
        username="consult",
        email="consult@example.com",
        password="consultpass123",
        role=User.Role.CONSULTANT,
    )


@pytest.fixture
def produit(db):
    cat = Categorie.objects.create(name="Antibiotiques")
    four = Fournisseur.objects.create(name="MedSupply")
    return Produit.objects.create(
        code="MED-001",
        name="Amoxicilline 500mg",
        unit_price=4.50,
        stock_qty=100,
        reorder_level=20,
        category=cat,
        supplier=four,
    )


@pytest.fixture
def produit_inactive(db):
    cat = Categorie.objects.create(name="Autre")
    four = Fournisseur.objects.create(name="AutreFour")
    return Produit.objects.create(
        code="MED-999",
        name="Inactif",
        unit_price=1,
        stock_qty=10,
        reorder_level=2,
        is_active=False,
        category=cat,
        supplier=four,
    )


def _login(api_client, username, password):
    r = api_client.post(
        "/api/auth/login/", {"username": username, "password": password}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    return r


# ---------- Lecture ----------

@pytest.mark.django_db
def test_pharmacien_can_list_entries(api_client, pharma_user):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/stock/in/")
    assert r.status_code == 200


@pytest.mark.django_db
def test_pharmacien_can_list_exits(api_client, pharma_user):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/stock/out/")
    assert r.status_code == 200


@pytest.mark.django_db
def test_consultant_can_list_movements(api_client, consultant_user):
    _login(api_client, "consult", "consultpass123")
    r = api_client.get("/api/stock/movements/")
    assert r.status_code == 200


# ---------- Permissions ----------

@pytest.mark.django_db
def test_pharmacien_cannot_create_entry(api_client, pharma_user, produit):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.post(
        "/api/stock/in/",
        {"product": produit.id, "quantity": 10, "unit_price": "4.50"},
    )
    assert r.status_code == 403


@pytest.mark.django_db
def test_consultant_cannot_create_exit(api_client, consultant_user, produit):
    _login(api_client, "consult", "consultpass123")
    r = api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 5, "reason": "VENTE"}
    )
    assert r.status_code == 403


@pytest.mark.django_db
def test_gest_user_can_create_entry(api_client, gest_user, produit):
    _login(api_client, "gest", "gestpass123")
    r = api_client.post(
        "/api/stock/in/",
        {"product": produit.id, "quantity": 50, "unit_price": "4.50"},
    )
    assert r.status_code == 201


@pytest.mark.django_db
def test_admin_can_create_entry(api_client, admin_user, produit):
    _login(api_client, "admin", "adminpass123")
    r = api_client.post(
        "/api/stock/in/",
        {"product": produit.id, "quantity": 25, "unit_price": "4.50"},
    )
    assert r.status_code == 201


# ---------- Règles métier ----------

@pytest.mark.django_db
def test_stock_incremented_after_entry(api_client, gest_user, produit):
    _login(api_client, "gest", "gestpass123")
    r = api_client.post(
        "/api/stock/in/",
        {"product": produit.id, "quantity": 50, "unit_price": "4.50"},
    )
    assert r.status_code == 201
    produit.refresh_from_db()
    assert produit.stock_qty == 150  # 100 + 50


@pytest.mark.django_db
def test_stock_decremented_after_exit(api_client, pharma_user, produit):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 30, "reason": "VENTE"}
    )
    assert r.status_code == 201
    produit.refresh_from_db()
    assert produit.stock_qty == 70  # 100 - 30


@pytest.mark.django_db
def test_exit_greater_than_stock_refused(api_client, pharma_user, produit):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 999, "reason": "VENTE"}
    )
    assert r.status_code == 400
    produit.refresh_from_db()
    assert produit.stock_qty == 100  # inchangé


@pytest.mark.django_db
def test_exit_on_inactive_product_refused(api_client, pharma_user, produit_inactive):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.post(
        "/api/stock/out/",
        {"product": produit_inactive.id, "quantity": 1, "reason": "VENTE"},
    )
    assert r.status_code == 400


@pytest.mark.django_db
def test_entry_on_inactive_product_refused(api_client, gest_user, produit_inactive):
    _login(api_client, "gest", "gestpass123")
    r = api_client.post(
        "/api/stock/in/", {"product": produit_inactive.id, "quantity": 5}
    )
    assert r.status_code == 400


# ---------- Vue unifiée ----------

@pytest.mark.django_db
def test_movements_list_combines_both(api_client, admin_user, gest_user, pharma_user, produit):
    _login(api_client, "admin", "adminpass123")
    api_client.post(
        "/api/stock/in/", {"product": produit.id, "quantity": 20, "unit_price": "4.50"}
    )
    api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 5, "reason": "VENTE"}
    )
    r = api_client.get("/api/stock/movements/")
    assert r.status_code == 200
    assert r.data["count"] == 2
    types = {row["type"] for row in r.data["results"]}
    assert types == {"IN", "OUT"}


@pytest.mark.django_db
def test_movements_filter_by_type(api_client, admin_user, produit):
    _login(api_client, "admin", "adminpass123")
    api_client.post(
        "/api/stock/in/", {"product": produit.id, "quantity": 20, "unit_price": "4.50"}
    )
    api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 5, "reason": "VENTE"}
    )
    r = api_client.get("/api/stock/movements/?type=OUT")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["type"] == "OUT"


# ---------- Audit ----------

@pytest.mark.django_db
def test_audit_log_created_on_entry(api_client, gest_user, produit):
    _login(api_client, "gest", "gestpass123")
    api_client.post(
        "/api/stock/in/", {"product": produit.id, "quantity": 10, "unit_price": "4.50"}
    )
    logs = AuditLog.objects.filter(entity="entree_stock", action="CREATE")
    assert logs.count() == 1
    log = logs.first()
    assert log.new_value["stock_before"] == 100
    assert log.new_value["stock_after"] == 110


@pytest.mark.django_db
def test_audit_log_created_on_exit(api_client, pharma_user, produit):
    _login(api_client, "pharma", "pharmapass123")
    api_client.post(
        "/api/stock/out/", {"product": produit.id, "quantity": 10, "reason": "VENTE"}
    )
    logs = AuditLog.objects.filter(entity="sortie_stock", action="CREATE")
    assert logs.count() == 1
    log = logs.first()
    assert log.new_value["stock_before"] == 100
    assert log.new_value["stock_after"] == 90