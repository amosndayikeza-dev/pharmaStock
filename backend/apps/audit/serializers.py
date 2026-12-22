# ============================================================
# Sérialiseur du journal d'audit (lecture seule)
# ============================================================
from rest_framework import serializers

from .models import AuditLog


# ============================================================
# Lecture d'une entrée d'audit
# - Expose l'auteur (id, username, role)
# - Expose old_value / new_value en JSON brut
# ============================================================
class AuditLogSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source="user.username", read_only=True)
    user_role = serializers.CharField(source="user.role", read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "action",
            "entity",
            "entity_id",
            "old_value",
            "new_value",
            "ip",
            "timestamp",
            "user",
            "user_username",
            "user_role",
        ]
        read_only_fields = fields