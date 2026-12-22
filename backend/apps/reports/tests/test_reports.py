# ============================================================
# Tests du module reports
# ============================================================
from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.products.models import Categorie, Fournisseur, Produit
from apps.stock.models import EntreeStock, SortieStock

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
        username="gest", email="gest@example.com", password="gestpass123",
        role=User.Role.GESTIONNAIRE,
    )


@pytest.fixture
def pharma_user(db):
    return User.objects.create_user(
        username="pharma", email="pharma@example.com", password="pharmapass123",
        role=User.Role.PHARMACIEN,
    )


@pytest.fixture
def consultant_user(db):
    return User.objects.create_user(
        username="consult", email="consult@example.com", password="consultpass123",
        role=User.Role.CONSULTANT,
    )


@pytest.fixture
def produits(db):
    cat = Categorie.objects.create(name="Antibiotiques")
    four = Fournisseur.objects.create(name="MedSupply")
    today = timezone.now().date()
    Produit.objects.create(
        code="P-001", name="Périmé", unit_price=4.50, stock_qty=10,
        reorder_level=5, expiry_date=today - timedelta(days=10),
        category=cat, supplier=four,
    )
    Produit.objects.create(
        code="P-002", name="Bientôt périmé", unit_price=2.10, stock_qty=50,
        reorder_level=5, expiry_date=today + timedelta(days=30),
        category=cat, supplier=four,
    )
    Produit.objects.create(
        code="P-003", name="Frais", unit_price=3.20, stock_qty=100,
        reorder_level=5, expiry_date=today + timedelta(days=200),
        category=cat, supplier=four,
    )
    return True


def _login(api_client, username, password):
    r = api_client.post(
        "/api/auth/login/", {"username": username, "password": password}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
    return r


# ---------- Authentification requise ----------

@pytest.mark.django_db
def test_reports_require_authentication(api_client, db):
    for url in [
        "/api/reports/expired/",
        "/api/reports/expiring/",
        "/api/reports/weekly/",
        "/api/reports/stock/",
        "/api/reports/audit-by-user/",
    ]:
        r = api_client.get(url)
        assert r.status_code == 401, f"{url} should require auth"


# ---------- PDF valide pour chaque rapport ----------

@pytest.mark.django_db
def test_expired_report_returns_pdf(api_client, consultant_user, produits):
    _login(api_client, "consult", "consultpass123")
    r = api_client.get("/api/reports/expired/")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"


@pytest.mark.django_db
def test_expiring_report_returns_pdf(api_client, pharma_user, produits):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/reports/expiring/")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"


@pytest.mark.django_db
def test_weekly_report_returns_pdf(api_client, gest_user):
    _login(api_client, "gest", "gestpass123")
    r = api_client.get("/api/reports/weekly/")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"


@pytest.mark.django_db
def test_stock_report_returns_pdf(api_client, admin_user, produits):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/reports/stock/")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"


# ---------- Audit by user ----------

@pytest.mark.django_db
def test_audit_by_user_requires_admin(api_client, pharma_user):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get(f"/api/reports/audit-by-user/?user={pharma_user.id}")
    assert r.status_code == 403


@pytest.mark.django_db
def test_audit_by_user_requires_param(api_client, admin_user):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/reports/audit-by-user/")
    assert r.status_code == 400


@pytest.mark.django_db
def test_audit_by_user_returns_pdf(api_client, admin_user, pharma_user):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get(f"/api/reports/audit-by-user/?user={pharma_user.id}")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"


# ---------- Query params ----------

@pytest.mark.django_db
def test_weekly_accepts_weeks_param(api_client, gest_user):
    _login(api_client, "gest", "gestpass123")
    r = api_client.get("/api/reports/weekly/?weeks=8")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"


@pytest.mark.django_db
def test_expiring_accepts_days_param(api_client, gest_user, produits):
    _login(api_client, "gest", "gestpass123")
    r = api_client.get("/api/reports/expiring/?days=15")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"


@pytest.mark.django_db
def test_stock_accepts_include_inactive(api_client, admin_user, produits):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/reports/stock/?include_inactive=true")
    assert r.status_code == 200
    assert r["Content-Type"] == "application/pdf"


# ---------- Content-Disposition ----------

@pytest.mark.django_db
def test_pdf_has_content_disposition(api_client, admin_user, produits):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/reports/expired/")
    assert "attachment" in r["Content-Disposition"]
    assert ".pdf" in r["Content-Disposition"]