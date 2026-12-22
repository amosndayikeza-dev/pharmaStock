# ============================================================
# Générateurs PDF (reportlab)
# Chaque fonction retourne des bytes prêts à être envoyés
# ============================================================
from io import BytesIO

from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

# ============================================================
# Palette alignée sur la charte graphique de l'application
# ============================================================
COLOR_PRIMARY = colors.HexColor("#F59E0B")   # orange ambré
COLOR_DARK = colors.HexColor("#111827")      # texte principal
COLOR_MUTED = colors.HexColor("#6B7280")     # texte secondaire
COLOR_BG_ALT = colors.HexColor("#F9FAFB")    # lignes alternées
COLOR_BORDER = colors.HexColor("#E5E7EB")    # bordures
COLOR_DANGER = colors.HexColor("#DC2626")    # rouge
COLOR_WARNING = colors.HexColor("#D97706")   # orange foncé
COLOR_SUCCESS = colors.HexColor("#16A34A")   # vert

# Styles de paragraphes (cellules de tableau)
CELL_LEFT = ParagraphStyle(
    "cell_left", fontName="Helvetica", fontSize=8, leading=10,
    textColor=COLOR_DARK,
)
CELL_RIGHT = ParagraphStyle(
    "cell_right", fontName="Helvetica", fontSize=8, leading=10,
    textColor=COLOR_DARK, alignment=2,  # 2 = right
)
CELL_HEADER = ParagraphStyle(
    "cell_header", fontName="Helvetica-Bold", fontSize=8.5, leading=11,
    textColor=colors.white,
)


# ============================================================
# Helper : construit un PDF à partir d'un titre, des colonnes
# et des lignes. Gère l'en-tête, la meta et le pied de page.
#  - columns   : liste de libellés
#  - rows      : liste de listes de valeurs (str ou Paragraph)
#  - right_cols: indices des colonnes numériques (alignées à droite)
# ============================================================
def _build_pdf(
    title,
    columns,
    rows,
    generated_by,
    right_cols=None,
    landscape_mode=False,
    footer_note="Document généré automatiquement par PharmaStock.",
    extra_table_rows=None,
):
    right_cols = right_cols or []
    pagesize = landscape(A4) if landscape_mode else A4

    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=pagesize,
        leftMargin=1.2 * cm,
        rightMargin=1.2 * cm,
        topMargin=1.5 * cm,
        bottomMargin=1.5 * cm,
        title=title,
    )

    story = []

    # Bandeau de titre
    title_style = ParagraphStyle(
        "title", fontName="Helvetica-Bold", fontSize=16, leading=20,
        textColor=COLOR_DARK, spaceAfter=4,
    )
    story.append(Paragraph("PharmaStock", title_style))
    subtitle_style = ParagraphStyle(
        "subtitle", fontName="Helvetica-Bold", fontSize=12, leading=16,
        textColor=COLOR_PRIMARY, spaceAfter=2,
    )
    story.append(Paragraph(title, subtitle_style))

    meta_style = ParagraphStyle(
        "meta", fontName="Helvetica", fontSize=8.5, leading=11,
        textColor=COLOR_MUTED, spaceAfter=10,
    )
    now = timezone.now().strftime("%d/%m/%Y à %H:%M")
    story.append(
        Paragraph(
            f"Généré par <b>{generated_by.username}</b> "
            f"({generated_by.get_role_display()}) le {now}",
            meta_style,
        )
    )

    # Construction du tableau (en-tête + lignes)
    table_data = [
        [Paragraph(str(col), CELL_HEADER) for col in columns]
    ]
    for row in rows:
        table_data.append(
            [
                Paragraph(str(cell), CELL_RIGHT if i in right_cols else CELL_LEFT)
                for i, cell in enumerate(row)
            ]
        )

    if extra_table_rows:
        for row in extra_table_rows:
            table_data.append(
                [
                    Paragraph(str(cell), CELL_RIGHT if i in right_cols else CELL_LEFT)
                    for i, cell in enumerate(row)
                ]
            )

    # Largeur disponible
    available = pagesize[0] - 2.4 * cm
    ncols = len(columns)
    col_widths = [available / ncols] * ncols

    table = Table(table_data, colWidths=col_widths, repeatRows=1)

    # Style du tableau
    style = [
        # En-tête
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_DARK),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("GRID", (0, 0), (-1, -1), 0.25, COLOR_BORDER),
    ]

    # Lignes alternées
    for i in range(1, len(table_data)):
        if i % 2 == 0:
            style.append(("BACKGROUND", (0, i), (-1, i), COLOR_BG_ALT))

    # Ligne de total (si fournie en dernier)
    if extra_table_rows:
        total_row_index = len(table_data) - 1
        style.append(("BACKGROUND", (0, total_row_index), (-1, total_row_index), COLOR_BG_ALT))
        style.append(("FONTNAME", (0, total_row_index), (-1, total_row_index), "Helvetica-Bold"))

    table.setStyle(TableStyle(style))
    story.append(table)

    # Pied de page
    story.append(Spacer(1, 8))
    footer_style = ParagraphStyle(
        "footer", fontName="Helvetica-Oblique", fontSize=7.5, leading=10,
        textColor=COLOR_MUTED,
    )
    story.append(Paragraph(footer_note, footer_style))

    # Callback pour numéroter les pages
    def _on_page(canvas, doc_obj):
        canvas.saveState()
        canvas.setFont("Helvetica", 8)
        canvas.setFillColor(COLOR_MUTED)
        page_text = f"Page {canvas.getPageNumber()}"
        canvas.drawRightString(
            doc_obj.pagesize[0] - 1.2 * cm,
            0.8 * cm,
            page_text,
        )
        canvas.restoreState()

    doc.build(story, onFirstPage=_on_page, onLaterPages=_on_page)
    return buf.getvalue()


# ============================================================
# Rapport — Produits périmés (R-RAP-02)
# ============================================================
def generate_expired_report(products, generated_by):
    today = timezone.now().date()
    columns = ["Code", "Nom", "Catégorie", "Stock", "Date péremption", "Jours périmé"]
    rows = []
    for p in products:
        days = (today - p.expiry_date).days if p.expiry_date else 0
        rows.append(
            [
                p.code,
                p.name,
                p.category.name,
                p.stock_qty,
                p.expiry_date.strftime("%d/%m/%Y") if p.expiry_date else "—",
                days,
            ]
        )
    if not rows:
        rows = [["—", "Aucun produit périmé", "—", "—", "—", "—"]]
    return _build_pdf(
        title="Rapport — Produits périmés",
        columns=columns,
        rows=rows,
        generated_by=generated_by,
        right_cols=[3, 5],
        landscape_mode=False,
        footer_note=(
            "Produits actifs dont la date de péremption est dépassée. "
            "Document généré automatiquement par PharmaStock."
        ),
    )


# ============================================================
# Rapport — Produits bientôt périmés (R-RAP-03)
# ============================================================
def generate_expiring_report(products, generated_by, days=90):
    today = timezone.now().date()
    columns = ["Code", "Nom", "Catégorie", "Stock", "Date péremption", "Jours restants"]
    rows = []
    for p in products:
        remaining = (p.expiry_date - today).days if p.expiry_date else 0
        rows.append(
            [
                p.code,
                p.name,
                p.category.name,
                p.stock_qty,
                p.expiry_date.strftime("%d/%m/%Y") if p.expiry_date else "—",
                remaining,
            ]
        )
    if not rows:
        rows = [["—", "Aucun produit bientôt périmé", "—", "—", "—", "—"]]
    return _build_pdf(
        title=f"Rapport — Produits bientôt périmés (≤ {days} jours)",
        columns=columns,
        rows=rows,
        generated_by=generated_by,
        right_cols=[3, 5],
        landscape_mode=False,
        footer_note=(
            f"Produits actifs dont la péremption est prévue dans les {days} prochains jours. "
            "Document généré automatiquement par PharmaStock."
        ),
    )


# ============================================================
# Rapport — Mouvements hebdomadaires (R-RAP-01)
# ============================================================
def generate_weekly_movements_report(weekly_data, generated_by, weeks=4):
    columns = ["Semaine", "Entrées", "Sorties", "Solde"]
    rows = []
    for w in weekly_data:
        label = f"{w['week_start'].strftime('%d/%m')} → {w['week_end'].strftime('%d/%m/%Y')}"
        rows.append([label, w["entries"], w["exits"], w["net"]])
    if not rows:
        rows = [["—", "—", "—", "—"]]
    return _build_pdf(
        title=f"Rapport — Mouvements hebdomadaires ({weeks} dernières semaines)",
        columns=columns,
        rows=rows,
        generated_by=generated_by,
        right_cols=[1, 2, 3],
        landscape_mode=False,
        footer_note=(
            "Solde = entrées − sorties. "
            "Document généré automatiquement par PharmaStock."
        ),
    )


# ============================================================
# Rapport — État du stock + valorisation (R-RAP-04)
# ============================================================
def generate_stock_report(stock_rows, total_value, generated_by):
    columns = [
        "Code", "Nom", "Catégorie", "Stock", "Seuil",
        "Prix unit.", "Valeur", "Statut",
    ]
    rows = []
    for r in stock_rows:
        rows.append(
            [
                r["code"],
                r["name"],
                r["category"],
                r["stock_qty"],
                r["reorder_level"],
                f"{r['unit_price']:.2f}",
                f"{r['value']:.2f}",
                r["status"],
            ]
        )
    if not rows:
        rows = [["—", "Aucun produit", "—", "—", "—", "—", "—", "—"]]

    total_row = [
        ["TOTAL", "", "", "", "", "", f"{total_value:.2f}", ""],
    ]

    return _build_pdf(
        title="Rapport — État du stock",
        columns=columns,
        rows=rows,
        generated_by=generated_by,
        right_cols=[3, 4, 5, 6],
        landscape_mode=True,
        extra_table_rows=total_row,
        footer_note=(
            "Statuts : IN_STOCK (en stock), LOW_STOCK (stock bas), "
            "EXPIRING (bientôt périmé), EXPIRED (périmé), INACTIVE (désactivé). "
            "Document généré automatiquement par PharmaStock."
        ),
    )


# ============================================================
# Rapport — Historique d'audit par utilisateur (R-RAP-05)
# ============================================================
def generate_audit_by_user_report(audit_logs, target_user, generated_by, date_from=None, date_to=None):
    columns = ["Date", "Action", "Entité", "ID", "Détails"]
    rows = []
    for log in audit_logs:
        details_parts = []
        if log.new_value:
            details_parts.append(
                ", ".join(f"{k}={v}" for k, v in log.new_value.items())
            )
        details = " | ".join(details_parts) if details_parts else "—"
        rows.append(
            [
                log.timestamp.strftime("%d/%m/%Y %H:%M"),
                log.action,
                log.entity,
                log.entity_id if log.entity_id is not None else "—",
                details[:120],  # tronqué pour éviter un débordement
            ]
        )
    if not rows:
        rows = [["—", "—", "—", "—", "Aucune action sur la période"]]

    period_note = ""
    if date_from or date_to:
        period_note = (
            f" — période : {date_from or 'début'} → {date_to or 'aujourd’hui'}"
        )

    return _build_pdf(
        title=(
            f"Rapport — Historique de {target_user.username} "
            f"({target_user.get_role_display()}){period_note}"
        ),
        columns=columns,
        rows=rows,
        generated_by=generated_by,
        right_cols=[],
        landscape_mode=True,
        footer_note=(
            "Détails : paires clé=valeur issues de new_value (JSON). "
            "Document généré automatiquement par PharmaStock."
        ),
    )