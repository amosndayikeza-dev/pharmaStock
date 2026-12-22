# ============================================================
# Tests des endpoints auth + CRUD utilisateurs
# ============================================================
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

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
def pharma_user(db):
    return User.objects.create_user(
        username="pharma",
        email="pharma@example.com",
        password="pharmapass123",
        role=User.Role.PHARMACIEN,
    )


@pytest.mark.django_db
def test_login_success(api_client, admin_user):
    response = api_client.post(
        "/api/auth/login/", {"username": "admin", "password": "adminpass123"}
    )
    assert response.status_code == 200
    assert "access" in response.data
    assert "refresh" in response.data
    assert response.data["user"]["username"] == "admin"


@pytest.mark.django_db
def test_login_wrong_password(api_client, admin_user):
    response = api_client.post(
        "/api/auth/login/", {"username": "admin", "password": "wrong"}
    )
    assert response.status_code == 401


@pytest.mark.django_db
def test_login_inactive_user(api_client, db):
    User.objects.create_user(
        username="inactive",
        email="inactive@example.com",
        password="pass12345",
        is_active=False,
    )
    response = api_client.post(
        "/api/auth/login/", {"username": "inactive", "password": "pass12345"}
    )
    assert response.status_code == 401


@pytest.mark.django_db
def test_logout_blacklists_refresh(api_client, pharma_user):
    login = api_client.post(
        "/api/auth/login/", {"username": "pharma", "password": "pharmapass123"}
    )
    access, refresh = login.data["access"], login.data["refresh"]
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    response = api_client.post("/api/auth/logout/", {"refresh": refresh})
    assert response.status_code == 204
    # Le refresh ne doit plus fonctionner
    api_client.credentials()
    after = api_client.post("/api/auth/refresh/", {"refresh": refresh})
    assert after.status_code == 401


@pytest.mark.django_db
def test_users_list_requires_admin(api_client, pharma_user):
    login = api_client.post(
        "/api/auth/login/", {"username": "pharma", "password": "pharmapass123"}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    response = api_client.get("/api/users/")
    assert response.status_code == 403


@pytest.mark.django_db
def test_admin_can_create_user(api_client, admin_user):
    login = api_client.post(
        "/api/auth/login/", {"username": "admin", "password": "adminpass123"}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    response = api_client.post(
        "/api/users/",
        {
            "username": "newuser",
            "email": "newuser@example.com",
            "password": "newpass123",
            "role": "PHARMACIEN",
        },
    )
    assert response.status_code == 201
    assert response.data["username"] == "newuser"
    assert response.data["role"] == "PHARMACIEN"


@pytest.mark.django_db
def test_admin_can_deactivate_user(api_client, admin_user, pharma_user):
    login = api_client.post(
        "/api/auth/login/", {"username": "admin", "password": "adminpass123"}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    response = api_client.patch(f"/api/users/{pharma_user.id}/deactivate/")
    assert response.status_code == 200
    pharma_user.refresh_from_db()
    assert pharma_user.is_active is False


@pytest.mark.django_db
def test_destroy_not_allowed(api_client, admin_user, pharma_user):
    login = api_client.post(
        "/api/auth/login/", {"username": "admin", "password": "adminpass123"}
    )
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
    response = api_client.delete(f"/api/users/{pharma_user.id}/")
    assert response.status_code == 405