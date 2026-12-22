# ============================================================
# Tests du module audit
# ============================================================
from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.audit.models import AuditLog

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


# ---------- Permissions ----------

@pytest.mark.django_db
def test_admin_can_list_audit(api_client, admin_user):
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/audit/")
    assert r.status_code == 200


@pytest.mark.django_db
def test_gestionnaire_cannot_list_audit(api_client, gest_user):
    _login(api_client, "gest", "gestpass123")
    r = api_client.get("/api/audit/")
    assert r.status_code == 403


@pytest.mark.django_db
def test_pharmacien_cannot_list_audit(api_client, pharma_user):
    _login(api_client, "pharma", "pharmapass123")
    r = api_client.get("/api/audit/")
    assert r.status_code == 403


@pytest.mark.django_db
def test_anonymous_cannot_list_audit(api_client, db):
    r = api_client.get("/api/audit/")
    assert r.status_code == 401


# ---------- Filtres ----------

@pytest.mark.django_db
def test_filter_by_action(api_client, admin_user):
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="produit", entity_id=1
    )
    AuditLog.objects.create(
        user=admin_user, action="UPDATE", entity="produit", entity_id=1
    )
    _login(api_client, "admin", "adminpass123")
    # Note : le login crée aussi un LOGIN, mais on filtre sur CREATE
    r = api_client.get("/api/audit/?action=CREATE")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["action"] == "CREATE"


@pytest.mark.django_db
def test_filter_by_entity(api_client, admin_user):
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="produit", entity_id=1
    )
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="utilisateur", entity_id=2
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/audit/?entity=produit")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["entity"] == "produit"


@pytest.mark.django_db
def test_filter_by_user(api_client, admin_user, gest_user):
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="produit", entity_id=1
    )
    AuditLog.objects.create(
        user=gest_user, action="CREATE", entity="produit", entity_id=2
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get(f"/api/audit/?user={gest_user.id}")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["user"] == gest_user.id


@pytest.mark.django_db
def test_filter_by_date_range(api_client, admin_user):
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)
    tomorrow = today + timedelta(days=1)
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="produit", entity_id=1
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get(
        f"/api/audit/?date_from={yesterday}&date_to={tomorrow}"
    )
    assert r.status_code == 200
    assert r.data["count"] >= 2  # au moins CREATE + LOGIN


@pytest.mark.django_db
def test_search_by_entity(api_client, admin_user):
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="produit", entity_id=1
    )
    AuditLog.objects.create(
        user=admin_user, action="CREATE", entity="fournisseur", entity_id=1
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/audit/?search=fournisseur")
    assert r.status_code == 200
    assert r.data["count"] == 1
    assert r.data["results"][0]["entity"] == "fournisseur"


# ---------- Contenu de la réponse ----------

@pytest.mark.django_db
def test_audit_payload_shape(api_client, admin_user):
    AuditLog.objects.create(
        user=admin_user,
        action="UPDATE",
        entity="produit",
        entity_id=42,
        old_value={"stock_qty": 10},
        new_value={"stock_qty": 20},
        ip="127.0.0.1",
    )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/audit/?action=UPDATE")
    assert r.status_code == 200
    entry = r.data["results"][0]
    assert entry["entity"] == "produit"
    assert entry["entity_id"] == 42
    assert entry["old_value"] == {"stock_qty": 10}
    assert entry["new_value"] == {"stock_qty": 20}
    assert entry["user_username"] == "admin"
    assert entry["user_role"] == "ADMIN"
    assert "timestamp" in entry


# ---------- Pagination / tri ----------

@pytest.mark.django_db
def test_ordering_desc_by_timestamp(api_client, admin_user):
    for i in range(3):
        AuditLog.objects.create(
            user=admin_user, action="CREATE", entity=f"e{i}", entity_id=i
        )
    _login(api_client, "admin", "adminpass123")
    r = api_client.get("/api/audit/?ordering=-timestamp")
    assert r.status_code == 200
    # Le plus récent en premier
    timestamps = [row["timestamp"] for row in r.data["results"]]
    assert timestamps == sorted(timestamps, reverse=True)