# ============================================================
# Helper central de journalisation d'audit
# ============================================================
from .middleware import get_current_ip
from .models import AuditLog


def log_action(
    user,
    action,
    entity,
    entity_id=None,
    old_value=None,
    new_value=None,
    ip=None,
):
    # ============================================================
    # Enregistre une entrée dans audit_log
    # - user      : utilisateur auteur de l'action
    # - action    : AuditLog.Action
    # - entity    : nom logique de la table concernée
    # - entity_id : identifiant de l'objet touché
    # - old_value : dict JSON (avant modification)
    # - new_value : dict JSON (après modification)
    # - ip        : si None, capturée via le middleware
    # ============================================================
    if ip is None:
        ip = get_current_ip()
    return AuditLog.objects.create(
        user=user,
        action=action,
        entity=entity,
        entity_id=entity_id,
        old_value=old_value,
        new_value=new_value,
        ip=ip,
    )