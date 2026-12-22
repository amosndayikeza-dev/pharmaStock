# ============================================================
# Tests du modèle User
# ============================================================
import pytest
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.mark.django_db
def test_create_user_default_role_is_consultant():
    user = User.objects.create_user(
        username="alice", email="alice@example.com", password="pass12345"
    )
    assert user.role == User.Role.CONSULTANT
    assert user.is_active is True
    assert user.check_password("pass12345")


@pytest.mark.django_db
def test_create_user_requires_email():
    with pytest.raises(ValueError):
        User.objects.create_user(username="bob", email="", password="pass12345")


@pytest.mark.django_db
def test_create_superuser_is_admin():
    su = User.objects.create_superuser(
        username="root", email="root@example.com", password="pass12345"
    )
    assert su.is_staff is True
    assert su.is_superuser is True
    assert su.role == User.Role.ADMIN


@pytest.mark.django_db
def test_role_helpers():
    u = User(username="u", email="u@example.com", role=User.Role.GESTIONNAIRE)
    assert u.is_gestionnaire is True
    assert u.is_admin is False
    assert u.is_pharmacien is False
    assert u.is_consultant is False