# ============================================================
# Vues REST du module reports
# Chaque vue renvoie un PDF binaire (Content-Type: application/pdf)
# ============================================================
from django.contrib.auth import get_user_model
from django.http import Http404, HttpResponse
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin

from .generators import (
    generate_audit_by_user_report,
    generate_expired_report,
    generate_expiring_report,
    generate_stock_report,
    generate_weekly_movements_report,
)
from .services import (
    get_audit_by_user,
    get_expired_products,
    get_expiring_products,
    get_stock_report,
    get_weekly_movements,
)

User = get_user_model()


# ============================================================
# Helper : emballe des bytes en réponse HTTP PDF téléchargeable
# ============================================================
def _pdf_response(pdf_bytes, filename_prefix):
    now = timezone.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{filename_prefix}_{now}.pdf"
    response = HttpResponse(pdf_bytes, content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    return response


# ============================================================
# GET /api/reports/expired/
# ============================================================
class ExpiredProductsReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        products = get_expired_products()
        pdf = generate_expired_report(products, request.user)
        return _pdf_response(pdf, "rapport_perimes")


# ============================================================
# GET /api/reports/expiring/?days=90
# ============================================================
class ExpiringProductsReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            days = int(request.query_params.get("days", 90))
            if days < 1 or days > 365:
                days = 90
        except (TypeError, ValueError):
            days = 90
        products = get_expiring_products(days=days)
        pdf = generate_expiring_report(products, request.user, days=days)
        return _pdf_response(pdf, f"rapport_bientot_perimes_{days}j")


# ============================================================
# GET /api/reports/weekly/?weeks=4
# ============================================================
class WeeklyMovementsReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            weeks = int(request.query_params.get("weeks", 4))
            if weeks < 1 or weeks > 52:
                weeks = 4
        except (TypeError, ValueError):
            weeks = 4
        data = get_weekly_movements(weeks=weeks)
        pdf = generate_weekly_movements_report(data, request.user, weeks=weeks)
        return _pdf_response(pdf, f"rapport_mouvements_hebdo_{weeks}sem")


# ============================================================
# GET /api/reports/stock/?include_inactive=true|false
# ============================================================
class StockReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        include_inactive = (
            request.query_params.get("include_inactive", "false").lower()
            == "true"
        )
        rows, total_value = get_stock_report(include_inactive=include_inactive)
        pdf = generate_stock_report(rows, total_value, request.user)
        return _pdf_response(pdf, "rapport_etat_stock")


# ============================================================
# GET /api/reports/audit-by-user/?user=<id>&date_from=&date_to=
# Réservé aux administrateurs
# ============================================================
class AuditByUserReportView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        user_id = request.query_params.get("user")
        if not user_id:
            return HttpResponse(
                '{"detail": "Paramètre user obligatoire."}',
                content_type="application/json",
                status=400,
            )
        try:
            target = User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise Http404("Utilisateur introuvable.")

        date_from = request.query_params.get("date_from")
        date_to = request.query_params.get("date_to")
        logs = get_audit_by_user(user_id, date_from=date_from, date_to=date_to)
        pdf = generate_audit_by_user_report(
            logs, target, request.user, date_from=date_from, date_to=date_to
        )
        return _pdf_response(pdf, f"audit_{target.username}")