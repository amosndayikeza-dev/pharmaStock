# ============================================================
# Routes du module reports
# Montées sous /api/ dans config/urls.py
# ============================================================
from django.urls import path

from .views import (
    AuditByUserReportView,
    ExpiredProductsReportView,
    ExpiringProductsReportView,
    StockReportView,
    WeeklyMovementsReportView,
)

urlpatterns = [
    path("reports/expired/", ExpiredProductsReportView.as_view(), name="report-expired"),
    path("reports/expiring/", ExpiringProductsReportView.as_view(), name="report-expiring"),
    path("reports/weekly/", WeeklyMovementsReportView.as_view(), name="report-weekly"),
    path("reports/stock/", StockReportView.as_view(), name="report-stock"),
    path(
        "reports/audit-by-user/",
        AuditByUserReportView.as_view(),
        name="report-audit-by-user",
    ),
]