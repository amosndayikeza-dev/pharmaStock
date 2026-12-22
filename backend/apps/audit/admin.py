# ============================================================
# Enregistrement du journal d'audit dans l'admin Django
# Lecture seule (immuable)
# ============================================================
from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = (
        "timestamp",
        "user",
        "action",
        "entity",
        "entity_id",
        "ip",
    )
    list_filter = ("action", "entity", "timestamp")
    search_fields = ("user__username", "entity", "action")
    ordering = ("-timestamp",)
    readonly_fields = (
        "timestamp",
        "user",
        "action",
        "entity",
        "entity_id",
        "old_value",
        "new_value",
        "ip",
    )
    fieldsets = (
        ("Auteur", {"fields": ("user", "ip", "timestamp")}),
        ("Action", {"fields": ("action", "entity", "entity_id")}),
        ("Détails", {"fields": ("old_value", "new_value")}),
    )

    # ============================================================
    # Interdit l'ajout, la modification et la suppression :
    # un journal d'audit est immuable
    # ============================================================
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False