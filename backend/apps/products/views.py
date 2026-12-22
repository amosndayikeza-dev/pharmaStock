# ============================================================
# Vues REST du module products
# ============================================================
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsAdmin, IsGestionnaireOrAdmin

from .filters import ProduitFilter
from .models import Categorie, Fournisseur, Produit
from .serializers import (
    CategorieSerializer,
    FournisseurSerializer,
    ProduitCreateSerializer,
    ProduitSerializer,
    ProduitUpdateSerializer,
)
from .services import (
    activate_fournisseur,
    activate_produit,
    create_categorie,
    create_fournisseur,
    create_produit,
    deactivate_fournisseur,
    deactivate_produit,
    update_categorie,
    update_fournisseur,
    update_produit,
)


# ============================================================
# Catégories — /api/categories/
# Lecture : tout authentifié | Écriture : gestionnaire ou admin
# ============================================================
class CategorieViewSet(viewsets.ModelViewSet):
    queryset = Categorie.objects.all().order_by("name")
    serializer_class = CategorieSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ["name", "description"]
    ordering_fields = ["name"]

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsGestionnaireOrAdmin()]

    def create(self, request, *args, **kwargs):
        serializer = CategorieSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = create_categorie(
            actor=request.user,
            name=serializer.validated_data["name"],
            description=serializer.validated_data.get("description", ""),
        )
        return Response(CategorieSerializer(obj).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        target = self.get_object()
        serializer = CategorieSerializer(target, data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = update_categorie(
            actor=request.user,
            categorie=target,
            name=serializer.validated_data["name"],
            description=serializer.validated_data.get("description", ""),
        )
        return Response(CategorieSerializer(obj).data)

    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "La suppression des catégories n'est pas autorisée."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )


# ============================================================
# Fournisseurs — /api/suppliers/
# Lecture : tout authentifié | Écriture : gestionnaire ou admin
# ============================================================
class FournisseurViewSet(viewsets.ModelViewSet):
    queryset = Fournisseur.objects.all().order_by("name")
    serializer_class = FournisseurSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ["name", "contact_name", "email"]
    filterset_fields = ["is_active"]
    ordering_fields = ["name"]

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsGestionnaireOrAdmin()]

    def create(self, request, *args, **kwargs):
        serializer = FournisseurSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = create_fournisseur(request.user, serializer.validated_data)
        return Response(FournisseurSerializer(obj).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        target = self.get_object()
        serializer = FournisseurSerializer(target, data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = update_fournisseur(request.user, target, serializer.validated_data)
        return Response(FournisseurSerializer(obj).data)

    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "Utilisez /deactivate/ pour désactiver un fournisseur."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(detail=True, methods=["patch"], url_path="deactivate")
    def deactivate(self, request, pk=None):
        obj = self.get_object()
        deactivate_fournisseur(request.user, obj)
        return Response(FournisseurSerializer(obj).data)

    @action(detail=True, methods=["patch"], url_path="activate")
    def activate(self, request, pk=None):
        obj = self.get_object()
        activate_fournisseur(request.user, obj)
        return Response(FournisseurSerializer(obj).data)


# ============================================================
# Produits — /api/products/
# Lecture : tout authentifié | Écriture : gestionnaire ou admin
# ============================================================
class ProduitViewSet(viewsets.ModelViewSet):
    queryset = Produit.objects.select_related("category", "supplier").order_by("name")
    serializer_class = ProduitSerializer
    permission_classes = [IsAuthenticated]
    filterset_class = ProduitFilter
    search_fields = ["name", "code", "description"]
    ordering_fields = ["name", "unit_price", "stock_qty", "expiry_date", "created_at"]

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [IsAuthenticated()]
        return [IsGestionnaireOrAdmin()]

    def get_serializer_class(self):
        if self.action == "create":
            return ProduitCreateSerializer
        if self.action in ("update", "partial_update"):
            return ProduitUpdateSerializer
        return ProduitSerializer

    def create(self, request, *args, **kwargs):
        serializer = ProduitCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = create_produit(request.user, serializer.validated_data)
        return Response(ProduitSerializer(obj).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        target = self.get_object()
        serializer = ProduitUpdateSerializer(target, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        obj = update_produit(request.user, target, serializer.validated_data)
        return Response(ProduitSerializer(obj).data)

    def destroy(self, request, *args, **kwargs):
        return Response(
            {"detail": "Utilisez /deactivate/ pour désactiver un produit."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(detail=True, methods=["patch"], url_path="deactivate")
    def deactivate(self, request, pk=None):
        obj = self.get_object()
        deactivate_produit(request.user, obj)
        return Response(ProduitSerializer(obj).data)

    @action(detail=True, methods=["patch"], url_path="activate")
    def activate(self, request, pk=None):
        obj = self.get_object()
        activate_produit(request.user, obj)
        return Response(ProduitSerializer(obj).data)