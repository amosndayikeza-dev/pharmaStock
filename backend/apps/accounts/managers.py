# ============================================================
# Gestionnaire d'utilisateurs personnalisé
# ============================================================
from django.contrib.auth.models import UserManager as BaseUserManager


class UserManager(BaseUserManager):
    # ============================================================
    # Crée un utilisateur standard (email obligatoire)
    # ============================================================
    def create_user(self, username, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse e-mail est obligatoire.")
        email = self.normalize_email(email)
        extra_fields.setdefault("is_active", True)
        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    # ============================================================
    # Crée un superutilisateur (rôle ADMIN + is_staff + is_superuser)
    # ============================================================
    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "ADMIN")
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Un superutilisateur doit avoir is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Un superutilisateur doit avoir is_superuser=True.")
        return self.create_user(username, email, password, **extra_fields)