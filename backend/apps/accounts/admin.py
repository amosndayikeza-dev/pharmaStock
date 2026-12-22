# ============================================================
# Enregistrement du modèle User dans l'admin Django
# ============================================================
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "email", "role", "is_active", "is_staff", "created_at")
    list_filter = ("role", "is_active", "is_staff")
    search_fields = ("username", "email")
    ordering = ("-created_at",)

    fieldsets = BaseUserAdmin.fieldsets + (
        ("Rôle PharmaStock", {"fields": ("role", "created_at", "updated_at")}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Rôle PharmaStock", {"fields": ("role", "email")}),
    )
    readonly_fields = ("created_at", "updated_at")