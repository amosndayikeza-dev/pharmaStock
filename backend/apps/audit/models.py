# ============================================================
# Modèle AuditLog — journal des actions sensibles
# Alimenté par les services et (plus tard) par les signaux
# ============================================================
from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    # ============================================================
    # Énumération des actions traçables
    # ============================================================
    class Action(models.TextChoices):
        CREATE = "CREATE", "Création"
        UPDATE = "UPDATE", "Modification"
        DELETE = "DELETE", "Suppression"
        DEACTIVATE = "DEACTIVATE", "Désactivation"
        ACTIVATE = "ACTIVATE", "Activation"
        LOGIN = "LOGIN", "Connexion"
        LOGOUT = "LOGOUT", "Déconnexion"

    action = models.CharField("action", max_length=20, choices=Action.choices)
    entity = models.CharField("entité", max_length=50)
    entity_id = models.IntegerField("id de l'entité", null=True, blank=True)
    old_value = models.JSONField("ancienne valeur", null=True, blank=True)
    new_value = models.JSONField("nouvelle valeur", null=True, blank=True)
    ip = models.GenericIPAddressField("adresse IP", null=True, blank=True)
    timestamp = models.DateTimeField("horodatage", auto_now_add=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="audit_logs",
        verbose_name="utilisateur",
    )

    class Meta:
        db_table = "audit_log"
        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=["entity", "entity_id"]),
            models.Index(fields=["user"]),
            models.Index(fields=["timestamp"]),
        ]
        verbose_name = "entrée d'audit"
        verbose_name_plural = "journal d'audit"

    def __str__(self):
        return f"[{self.timestamp:%Y-%m-%d %H:%M}] {self.user} — {self.action} {self.entity}#{self.entity_id}"