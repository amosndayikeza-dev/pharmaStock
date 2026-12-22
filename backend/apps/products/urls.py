# ============================================================
# Routes du module products
# Montées sous /api/ dans config/urls.py
# ============================================================
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategorieViewSet, FournisseurViewSet, ProduitViewSet

router = DefaultRouter()
router.register("categories", CategorieViewSet, basename="categories")
router.register("suppliers", FournisseurViewSet, basename="suppliers")
router.register("products", ProduitViewSet, basename="products")

urlpatterns = [
    path("", include(router.urls)),
]