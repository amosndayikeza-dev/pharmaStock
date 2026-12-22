# ============================================================
# Vues REST du journal d'audit
# Consultation réservée aux administrateurs
# ============================================================
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics
from rest_framework.filters import OrderingFilter, SearchFilter

from apps.accounts.permissions import IsAdmin

from .filters import AuditLogFilter
from .models import AuditLog
from .serializers import AuditLogSerializer


# ============================================================
# GET /api/audit/
# Liste paginée des entrées d'audit (Admin uniquement)
# Supporte : filtres + recherche + tri + pagination
# ============================================================
class AuditLogListView(generics.ListAPIView):
    queryset = AuditLog.objects.select_related("user").order_by("-timestamp")
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdmin]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = AuditLogFilter
    search_fields = ["entity", "user__username", "action"]
    ordering_fields = ["timestamp", "action", "entity"]