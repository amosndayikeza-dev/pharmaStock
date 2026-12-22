# ============================================================
# Vues REST du module accounts
# ============================================================
from django.contrib.auth import get_user_model
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.audit.models import AuditLog
from apps.audit.utils import log_action

from .permissions import IsAdmin
from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    LogoutSerializer,
    UserCreateSerializer,
    UserSerializer,
    UserUpdateSerializer,
)
from .services import (
    activate_user_account,
    create_user_account,
    deactivate_user_account,
    update_user_account,
)

User = get_user_model()


# ============================================================
# POST /api/auth/login/
# Retourne { access, refresh, user }
# ============================================================
class LoginView(APIView):
    permission_classes = [AllowAny]
    # ⚠️ NE PAS vider authentication_classes : sans JWTAuthentication,
    # DRF n'a plus d'en-tête WWW-Authenticate et renvoie 403 au lieu
    # de 401 lors d'un échec d'authentification.

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.user
        log_action(
            user=user,
            action=AuditLog.Action.LOGIN,
            entity="utilisateur",
            entity_id=user.id,
        )
        # validated_data contient access, refresh et user
        # (serializer.data serait vide car les champs sont write_only)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


# ============================================================
# POST /api/auth/logout/
# Blackliste le refresh token fourni
# ============================================================
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data["refresh"])
            token.blacklist()
        except Exception:
            return Response(
                {"detail": "Token invalide ou déjà blacklisté."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        log_action(
            user=request.user,
            action=AuditLog.Action.LOGOUT,
            entity="utilisateur",
            entity_id=request.user.id,
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


# ============================================================
# POST /api/auth/change-password/
# ============================================================
class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"old_password": ["Mot de passe actuel incorrect."]},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data["new_password"])
        user.save()
        return Response({"detail": "Mot de passe modifié avec succès."})


# ============================================================
# ViewSet des utilisateurs — CRUD + actions
# /api/users/            GET, POST
# /api/users/{id}/       GET, PUT, PATCH
# /api/users/{id}/deactivate/  PATCH
# /api/users/{id}/activate/    PATCH
# /api/users/me/         GET
# ============================================================
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by("-created_at")
    permission_classes = [IsAdmin]
    lookup_value_regex = r"\d+"  # évite le conflit /users/me/ vs /users/{id}/

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        if self.action in ("update", "partial_update"):
            return UserUpdateSerializer
        return UserSerializer

    # ============================================================
    # POST /api/users/
    # ============================================================
    def create(self, request, *args, **kwargs):
        serializer = UserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = create_user_account(
            actor=request.user,
            username=data["username"],
            email=data["email"],
            password=data["password"],
            role=data.get("role", User.Role.CONSULTANT),
            is_active=data.get("is_active", True),
        )
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

    # ============================================================
    # PUT /api/users/{id}/
    # ============================================================
    def update(self, request, *args, **kwargs):
        target = self.get_object()
        serializer = UserUpdateSerializer(target, data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user = update_user_account(
            actor=request.user,
            target_user=target,
            email=data.get("email", target.email),
            role=data.get("role", target.role),
            is_active=data.get("is_active", target.is_active),
        )
        return Response(UserSerializer(user).data)

    # ============================================================
    # DELETE /api/users/{id}/ — interdit (désactivation obligatoire)
    # ============================================================
    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "Suppression physique interdite. Utilisez /deactivate/."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    # ============================================================
    # GET /api/users/me/ — profil de l'utilisateur connecté
    # ============================================================
    @action(detail=False, methods=["get"], url_path="me")
    def me(self, request):
        return Response(UserSerializer(request.user).data)

    # ============================================================
    # PATCH /api/users/{id}/deactivate/
    # ============================================================
    @action(detail=True, methods=["patch"], url_path="deactivate")
    def deactivate(self, request, pk=None):
        target = self.get_object()
        if target.id == request.user.id:
            return Response(
                {"detail": "Vous ne pouvez pas désactiver votre propre compte."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        deactivate_user_account(actor=request.user, target_user=target)
        return Response(UserSerializer(target).data)

    # ============================================================
    # PATCH /api/users/{id}/activate/
    # ============================================================
    @action(detail=True, methods=["patch"], url_path="activate")
    def activate(self, request, pk=None):
        target = self.get_object()
        activate_user_account(actor=request.user, target_user=target)
        return Response(UserSerializer(target).data)