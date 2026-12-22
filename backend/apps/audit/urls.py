# ============================================================
# Routes du module audit
# Montées sous /api/ dans config/urls.py
# ============================================================
from django.urls import path

from .views import AuditLogListView

urlpatterns = [
    path("audit/", AuditLogListView.as_view(), name="audit-list"),
]