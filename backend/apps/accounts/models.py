# ============================================================
# Modèle Utilisateur personnalisé avec rôle
# ============================================================
from django.contrib.auth.models import AbstractUser
from django.db import models

from .managers import UserManager


class User(AbstractUser):
    # ============================================================
    # Rôles métier de PharmaStock
    # ============================================================
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrateur"
        GESTIONNAIRE = "GESTIONNAIRE", "Gestionnaire de stock"
        PHARMACIEN = "PHARMACIEN", "Pharmacien / Vendeur"
        CONSULTANT = "CONSULTANT", "Consultant"

    email = models.EmailField("adresse e-mail", unique=True)
    role = models.CharField(
        "rôle",
        max_length=20,
        choices=Role.choices,
        default=Role.CONSULTANT,
    )
    created_at = models.DateTimeField("créé le", auto_now_add=True)
    updated_at = models.DateTimeField("mis à jour le", auto_now=True)

    objects = UserManager()

    class Meta:
        db_table = "utilisateur"
        verbose_name = "utilisateur"
        verbose_name_plural = "utilisateurs"

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

    # ============================================================
    # Helpers de permission (utilisés par les classes DRF)
    # ============================================================
    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_gestionnaire(self):
        return self.role == self.Role.GESTIONNAIRE

    @property
    def is_pharmacien(self):
        return self.role == self.Role.PHARMACIEN

    @property
    def is_consultant(self):
        return self.role == self.Role.CONSULTANT