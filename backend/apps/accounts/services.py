# ============================================================
# Services métier du module accounts
# Centralise la logique + journalisation d'audit
# ============================================================
from django.contrib.auth import get_user_model

from apps.audit.models import AuditLog
from apps.audit.utils import log_action

User = get_user_model()


# ============================================================
# Crée un utilisateur et journalise l'action CREATE
# ============================================================
def create_user_account(actor, username, email, password, role, is_active, ip=None):
    user = User(username=username, email=email, role=role, is_active=is_active)
    user.set_password(password)
    user.save()
    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="utilisateur",
        entity_id=user.id,
        new_value={
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
        },
        ip=ip,
    )
    return user


# ============================================================
# Met à jour un utilisateur et journalise l'action UPDATE
# ============================================================
def update_user_account(actor, target_user, email, role, is_active, ip=None):
    old = {
        "email": target_user.email,
        "role": target_user.role,
        "is_active": target_user.is_active,
    }
    target_user.email = email
    target_user.role = role
    target_user.is_active = is_active
    target_user.save()
    new = {
        "email": target_user.email,
        "role": target_user.role,
        "is_active": target_user.is_active,
    }
    log_action(
        user=actor,
        action=AuditLog.Action.UPDATE,
        entity="utilisateur",
        entity_id=target_user.id,
        old_value=old,
        new_value=new,
        ip=ip,
    )
    return target_user


# ============================================================
# Désactive un utilisateur (suppression logique)
# ============================================================
def deactivate_user_account(actor, target_user, ip=None):
    target_user.is_active = False
    target_user.save()
    log_action(
        user=actor,
        action=AuditLog.Action.DEACTIVATE,
        entity="utilisateur",
        entity_id=target_user.id,
        new_value={"is_active": False},
        ip=ip,
    )
    return target_user


# ============================================================
# Réactive un utilisateur préalablement désactivé
# ============================================================
def activate_user_account(actor, target_user, ip=None):
    target_user.is_active = True
    target_user.save()
    log_action(
        user=actor,
        action=AuditLog.Action.ACTIVATE,
        entity="utilisateur",
        entity_id=target_user.id,
        new_value={"is_active": True},
        ip=ip,
    )
    return target_user