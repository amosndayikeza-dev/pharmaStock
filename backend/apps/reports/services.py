# ============================================================
# Services du module reports
# Fournissent les données agrégées aux générateurs PDF
# ============================================================
from datetime import timedelta

from django.db.models import Sum
from django.utils import timezone

from apps.audit.models import AuditLog
from apps.products.models import Produit
from apps.stock.models import EntreeStock, SortieStock


# ============================================================
# Produits périmés (actifs uniquement — les inactifs sont déjà
# retirés du stock et ne nécessitent plus d'action)
# ============================================================
def get_expired_products():
    today = timezone.now().date()
    return (
        Produit.objects.filter(is_active=True, expiry_date__lt=today)
        .select_related("category", "supplier")
        .order_by("expiry_date")
    )


# ============================================================
# Produits bientôt périmés (par défaut dans les 90 jours)
# ============================================================
def get_expiring_products(days=90):
    today = timezone.now().date()
    limit = today + timedelta(days=days)
    return (
        Produit.objects.filter(
            is_active=True,
            expiry_date__gte=today,
            expiry_date__lte=limit,
        )
        .select_related("category", "supplier")
        .order_by("expiry_date")
    )


# ============================================================
# Mouvements par semaine (entrées / sorties / solde)
# Retourne une liste triée du plus récent au plus ancien
# Chaque élément : {week_start, week_end, entries, exits, net}
# ============================================================
def get_weekly_movements(weeks=4):
    today = timezone.now().date()
    # Lundi de la semaine courante
    start_of_this_week = today - timedelta(days=today.weekday())
    start = start_of_this_week - timedelta(weeks=weeks - 1)

    results = []
    for i in range(weeks):
        week_start = start + timedelta(weeks=i)
        week_end = week_start + timedelta(days=6)

        entries = (
            EntreeStock.objects.filter(
                date__date__gte=week_start, date__date__lte=week_end
            ).aggregate(total=Sum("quantity"))["total"]
            or 0
        )
        exits = (
            SortieStock.objects.filter(
                date__date__gte=week_start, date__date__lte=week_end
            ).aggregate(total=Sum("quantity"))["total"]
            or 0
        )
        results.append(
            {
                "week_start": week_start,
                "week_end": week_end,
                "entries": entries,
                "exits": exits,
                "net": entries - exits,
            }
        )
    # Du plus récent au plus ancien
    results.reverse()
    return results


# ============================================================
# État du stock — liste de produits avec valorisation
# Retourne une liste de dicts prêts pour le PDF
# ============================================================
def get_stock_report(include_inactive=False):
    qs = Produit.objects.select_related("category", "supplier").order_by("name")
    if not include_inactive:
        qs = qs.filter(is_active=True)

    rows = []
    total_value = 0
    for p in qs:
        value = p.unit_price * p.stock_qty
        total_value += value
        rows.append(
            {
                "code": p.code,
                "name": p.name,
                "category": p.category.name,
                "stock_qty": p.stock_qty,
                "reorder_level": p.reorder_level,
                "unit_price": p.unit_price,
                "value": value,
                "status": p.stock_status,
                "is_active": p.is_active,
            }
        )
    return rows, total_value


# ============================================================
# Historique d'audit filtré par utilisateur
# Optionnel : bornes de date (date_from / date_to)
# ============================================================
def get_audit_by_user(user_id, date_from=None, date_to=None):
    qs = (
        AuditLog.objects.filter(user_id=user_id)
        .select_related("user")
        .order_by("-timestamp")
    )
    if date_from:
        qs = qs.filter(timestamp__date__gte=date_from)
    if date_to:
        qs = qs.filter(timestamp__date__lte=date_to)
    return qs