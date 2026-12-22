# ============================================================
# Services métier du module products
# Toute création / modification / désactivation passe ici
# pour garantir la journalisation d'audit
# ============================================================
from apps.audit.models import AuditLog
from apps.audit.utils import log_action

from .models import Categorie, Fournisseur, Produit


# ============================================================
# --- CATEGORIE ---
# ============================================================

def create_categorie(actor, name, description=""):
    obj = Categorie.objects.create(name=name, description=description)
    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="categorie",
        entity_id=obj.id,
        new_value={"name": obj.name, "description": obj.description},
    )
    return obj


def update_categorie(actor, categorie, name, description):
    old = {"name": categorie.name, "description": categorie.description}
    categorie.name = name
    categorie.description = description
    categorie.save()
    log_action(
        user=actor,
        action=AuditLog.Action.UPDATE,
        entity="categorie",
        entity_id=categorie.id,
        old_value=old,
        new_value={"name": categorie.name, "description": categorie.description},
    )
    return categorie


# ============================================================
# --- FOURNISSEUR ---
# ============================================================

def create_fournisseur(actor, data):
    obj = Fournisseur.objects.create(**data)
    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="fournisseur",
        entity_id=obj.id,
        new_value={
            "name": obj.name,
            "email": obj.email,
            "phone": obj.phone,
            "is_active": obj.is_active,
        },
    )
    return obj


def update_fournisseur(actor, fournisseur, data):
    old = {
        "name": fournisseur.name,
        "contact_name": fournisseur.contact_name,
        "phone": fournisseur.phone,
        "email": fournisseur.email,
        "address": fournisseur.address,
        "is_active": fournisseur.is_active,
    }
    for field, value in data.items():
        setattr(fournisseur, field, value)
    fournisseur.save()
    new = {
        "name": fournisseur.name,
        "contact_name": fournisseur.contact_name,
        "phone": fournisseur.phone,
        "email": fournisseur.email,
        "address": fournisseur.address,
        "is_active": fournisseur.is_active,
    }
    log_action(
        user=actor,
        action=AuditLog.Action.UPDATE,
        entity="fournisseur",
        entity_id=fournisseur.id,
        old_value=old,
        new_value=new,
    )
    return fournisseur


def deactivate_fournisseur(actor, fournisseur):
    fournisseur.is_active = False
    fournisseur.save()
    log_action(
        user=actor,
        action=AuditLog.Action.DEACTIVATE,
        entity="fournisseur",
        entity_id=fournisseur.id,
        new_value={"is_active": False},
    )
    return fournisseur


def activate_fournisseur(actor, fournisseur):
    fournisseur.is_active = True
    fournisseur.save()
    log_action(
        user=actor,
        action=AuditLog.Action.ACTIVATE,
        entity="fournisseur",
        entity_id=fournisseur.id,
        new_value={"is_active": True},
    )
    return fournisseur


# ============================================================
# --- PRODUIT ---
# ============================================================

def create_produit(actor, data):
    obj = Produit.objects.create(**data)
    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="produit",
        entity_id=obj.id,
        new_value={
            "code": obj.code,
            "name": obj.name,
            "unit_price": str(obj.unit_price),
            "stock_qty": obj.stock_qty,
            "reorder_level": obj.reorder_level,
            "expiry_date": str(obj.expiry_date) if obj.expiry_date else None,
            "category_id": obj.category_id,
            "supplier_id": obj.supplier_id,
        },
    )
    return obj


def update_produit(actor, produit, data):
    old = {
        "name": produit.name,
        "description": produit.description,
        "unit_price": str(produit.unit_price),
        "reorder_level": produit.reorder_level,
        "expiry_date": str(produit.expiry_date) if produit.expiry_date else None,
        "category_id": produit.category_id,
        "supplier_id": produit.supplier_id,
    }
    for field, value in data.items():
        setattr(produit, field, value)
    produit.save()
    new = {
        "name": produit.name,
        "description": produit.description,
        "unit_price": str(produit.unit_price),
        "reorder_level": produit.reorder_level,
        "expiry_date": str(produit.expiry_date) if produit.expiry_date else None,
        "category_id": produit.category_id,
        "supplier_id": produit.supplier_id,
    }
    log_action(
        user=actor,
        action=AuditLog.Action.UPDATE,
        entity="produit",
        entity_id=produit.id,
        old_value=old,
        new_value=new,
    )
    return produit


def deactivate_produit(actor, produit):
    produit.is_active = False
    produit.save()
    log_action(
        user=actor,
        action=AuditLog.Action.DEACTIVATE,
        entity="produit",
        entity_id=produit.id,
        new_value={"is_active": False},
    )
    return produit


def activate_produit(actor, produit):
    produit.is_active = True
    produit.save()
    log_action(
        user=actor,
        action=AuditLog.Action.ACTIVATE,
        entity="produit",
        entity_id=produit.id,
        new_value={"is_active": True},
    )
    return produit