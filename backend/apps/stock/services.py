# ============================================================
# Services métier du module stock
# Toute écriture passe par ici : atomicité + audit garantis
# ============================================================
from django.db import transaction
from rest_framework.exceptions import NotFound, ValidationError

from apps.audit.models import AuditLog
from apps.audit.utils import log_action
from apps.products.models import Produit

from .models import EntreeStock, SortieStock


# ============================================================
# Enregistre une entrée de stock :
#  1. vérifie le produit (existe + actif)
#  2. crée EntreeStock
#  3. incrémente Produit.stock_qty
#  4. journalise l'audit avec stock_before / stock_after
# Tout se fait dans une seule transaction : en cas d'erreur,
# aucune modification n'est conservée.
# ============================================================
@transaction.atomic
def record_stock_in(actor, product_id, quantity, unit_price=0, supplier_id=None, note=""):
    if quantity is None or quantity <= 0:
        raise ValidationError({"quantity": "La quantité doit être strictement positive."})

    try:
        product = Produit.objects.get(id=product_id)
    except Produit.DoesNotExist:
        raise NotFound("Produit introuvable.")

    if not product.is_active:
        raise ValidationError(
            {"product": "Impossible d'enregistrer un mouvement sur un produit désactivé."}
        )

    old_stock = product.stock_qty

    entry = EntreeStock.objects.create(
        product=product,
        quantity=quantity,
        unit_price=unit_price,
        supplier_id=supplier_id,
        user=actor,
        note=note,
    )

    product.stock_qty = old_stock + quantity
    product.save(update_fields=["stock_qty", "updated_at"])

    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="entree_stock",
        entity_id=entry.id,
        new_value={
            "product_id": product.id,
            "product_code": product.code,
            "quantity": quantity,
            "unit_price": str(unit_price),
            "stock_before": old_stock,
            "stock_after": product.stock_qty,
        },
    )

    return entry


# ============================================================
# Enregistre une sortie de stock :
#  1. vérifie le produit (existe + actif)
#  2. vérifie la disponibilité (quantity <= stock_qty)
#  3. crée SortieStock
#  4. décrémente Produit.stock_qty
#  5. journalise l'audit avec stock_before / stock_after
# Transaction atomique : si l'étape 2 échoue, rien n'est écrit.
# ============================================================
@transaction.atomic
def record_stock_out(actor, product_id, quantity, reason="VENTE", note=""):
    if quantity is None or quantity <= 0:
        raise ValidationError({"quantity": "La quantité doit être strictement positive."})

    try:
        product = Produit.objects.get(id=product_id)
    except Produit.DoesNotExist:
        raise NotFound("Produit introuvable.")

    if not product.is_active:
        raise ValidationError(
            {"product": "Impossible d'enregistrer un mouvement sur un produit désactivé."}
        )

    if quantity > product.stock_qty:
        raise ValidationError(
            {
                "quantity": (
                    f"Stock insuffisant : demandé {quantity}, "
                    f"disponible {product.stock_qty}."
                )
            }
        )

    old_stock = product.stock_qty

    exit_record = SortieStock.objects.create(
        product=product,
        quantity=quantity,
        reason=reason,
        user=actor,
        note=note,
    )

    product.stock_qty = old_stock - quantity
    product.save(update_fields=["stock_qty", "updated_at"])

    log_action(
        user=actor,
        action=AuditLog.Action.CREATE,
        entity="sortie_stock",
        entity_id=exit_record.id,
        new_value={
            "product_id": product.id,
            "product_code": product.code,
            "quantity": quantity,
            "reason": reason,
            "stock_before": old_stock,
            "stock_after": product.stock_qty,
        },
    )

    return exit_record