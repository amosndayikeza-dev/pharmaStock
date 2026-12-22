# ============================================================
# Sérialiseurs du module accounts
# ============================================================
from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


# ============================================================
# Sérialiseur de lecture d'un utilisateur (réponse API)
# ============================================================
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "role",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


# ============================================================
# Sérialiseur de création d'un utilisateur (mot de passe haché)
# ============================================================
class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "role", "is_active"]


# ============================================================
# Sérialiseur de modification (pas de mot de passe ici)
# ============================================================
class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["email", "role", "is_active"]


# ============================================================
# Sérialiseur de connexion (JWT + infos utilisateur)
# ============================================================
class LoginSerializer(TokenObtainPairSerializer):
    # ============================================================
    # Ajoute l'objet "user" à la réponse du login
    # ============================================================
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


# ============================================================
# Sérialiseur de changement de mot de passe
# ============================================================
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)


# ============================================================
# Sérialiseur de déconnexion (refresh token à blacklister)
# ============================================================
class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()