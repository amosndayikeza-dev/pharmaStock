# ============================================================
# Commande de seed : données de démonstration PharmaStock
# Usage :
#   python manage.py seed_demo            → crée si absent
#   python manage.py seed_demo --clear    → efface puis recrée
# ============================================================
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.audit.models import AuditLog
from apps.products.models import Categorie, Fournisseur, Produit
from apps.stock.models import EntreeStock, SortieStock

User = get_user_model()


# ============================================================
# Définition des données de démonstration
# ============================================================

DEMO_USERS = [
    {
        "username": "gestionnaire",
        "email": "gest@pharmastock.local",
        "password": "gestpass123",
        "role": User.Role.GESTIONNAIRE,
        "first_name": "Alice",
        "last_name": "Ndayishimiye",
    },
    {
        "username": "pharmacien",
        "email": "pharma@pharmastock.local",
        "password": "pharmapass123",
        "role": User.Role.PHARMACIEN,
        "first_name": "Bob",
        "last_name": "Uwimana",
    },
    {
        "username": "consultant",
        "email": "consult@pharmastock.local",
        "password": "consultpass123",
        "role": User.Role.CONSULTANT,
        "first_name": "Claire",
        "last_name": "Hakizimana",
    },
]

DEMO_CATEGORIES = [
    ("Antibiotiques", "Médicaments contre les infections bactériennes"),
    ("Analgésiques", "Soulagement de la douleur"),
    ("Anti-inflammatoires", "Réduction de l'inflammation"),
    ("Vitamines & compléments", "Suppléments alimentaires"),
    ("Matériel médical", "Équipements et consommables"),
    ("Hygiène", "Produits d'hygiène et de désinfection"),
]

DEMO_SUPPLIERS = [
    {"name": "MedSupply SARL", "contact_name": "Jean Ndayishimiye",
     "phone": "+257 22 00 00 01", "email": "contact@medsupply.local",
     "address": "Bujumbura, Rohero"},
    {"name": "PharmaDist", "contact_name": "Marie Uwimana",
     "phone": "+257 22 00 00 02", "email": "info@pharmadist.local",
     "address": "Bujumbura, Kinindo"},
    {"name": "BioPharma", "contact_name": "Pierre Hakizimana",
     "phone": "+257 22 00 00 03", "email": "sales@biopharma.local",
     "address": "Gitega"},
    {"name": "MedLine International", "contact_name": "Sarah Kamikazi",
     "phone": "+257 22 00 00 04", "email": "orders@medline.local",
     "address": "Ngozi"},
    {"name": "Hôpital Central Fournitures", "contact_name": "Dr. Alain Ntakarutimana",
     "phone": "+257 22 00 00 05", "email": "supplies@hcf.local",
     "address": "Bujumbura"},
]


# ============================================================
# Spécifications produits :
#  (code, name, categ, fourn, prix, stock_final, seuil, expiry_offset_jours, actif, liste_sorties)
#  - expiry_offset_jours : None = pas de péremption, négatif = déjà périmé, positif = futur
#  - liste_sorties : [(jours_avant_aujourdhui, quantité, motif), ...]
# ============================================================
DEMO_PRODUCTS = [
    # --- Antibiotiques ---
    ("MED-001", "Amoxicilline 500mg gélules", "Antibiotiques", "MedSupply SARL",
     "4.50", 120, 20, 200, True, [(20, 15, "VENTE"), (10, 25, "VENTE"), (3, 10, "VENTE")]),
    ("MED-002", "Amoxicilline 250mg sirop", "Antibiotiques", "PharmaDist",
     "3.20", 80, 15, 180, True, [(15, 10, "VENTE"), (5, 8, "VENTE")]),
    ("MED-003", "Azithromycine 500mg", "Antibiotiques", "BioPharma",
     "6.80", 45, 15, 150, True, [(18, 5, "VENTE"), (7, 10, "VENTE")]),
    ("MED-004", "Ciprofloxacine 500mg", "Antibiotiques", "MedSupply SARL",
     "5.50", 15, 20, 120, True, [(22, 8, "VENTE"), (4, 4, "VENTE")]),
    ("MED-025", "Pénicilline V 500mg", "Antibiotiques", "PharmaDist",
     "3.80", 30, 10, -15, True, []),  # EXPIRÉ
    # --- Analgésiques ---
    ("MED-005", "Paracétamol 1g comprimés", "Analgésiques", "MedSupply SARL",
     "2.10", 300, 50, 400, True, [(21, 40, "VENTE"), (14, 60, "VENTE"), (7, 45, "VENTE"), (2, 30, "VENTE")]),
    ("MED-006", "Paracétamol 500mg", "Analgésiques", "BioPharma",
     "1.20", 500, 100, 380, True, [(25, 80, "VENTE"), (11, 100, "VENTE"), (1, 60, "VENTE")]),
    ("MED-007", "Ibuprofène 400mg", "Analgésiques", "PharmaDist",
     "3.20", 200, 40, 250, True, [(19, 30, "VENTE"), (9, 50, "VENTE"), (3, 25, "VENTE")]),
    ("MED-026", "Sirop antitussif enfant", "Analgésiques", "MedLine International",
     "5.90", 25, 10, -5, True, []),  # EXPIRÉ
    # --- Anti-inflammatoires ---
    ("MED-008", "Aspirine 100mg", "Anti-inflammatoires", "MedSupply SARL",
     "1.80", 8, 15, 30, True, [(20, 5, "VENTE"), (6, 3, "VENTE")]),  # LOW + EXPIRING
    ("MED-009", "Diclofénac 50mg", "Anti-inflammatoires", "BioPharma",
     "2.90", 60, 20, 10, True, [(16, 15, "VENTE"), (8, 10, "VENTE")]),  # EXPIRING
    # --- Vitamines ---
    ("MED-010", "Oméprazole 20mg", "Vitamines & compléments", "PharmaDist",
     "4.20", 90, 20, 210, True, [(17, 20, "VENTE"), (7, 15, "VENTE")]),
    ("MED-011", "Metformine 850mg", "Vitamines & compléments", "MedSupply SARL",
     "3.50", 45, 20, 300, True, [(12, 10, "VENTE"), (4, 8, "VENTE")]),
    ("MED-012", "Amlodipine 5mg", "Vitamines & compléments", "BioPharma",
     "2.80", 70, 20, 260, True, [(14, 15, "VENTE"), (5, 10, "VENTE")]),
    ("MED-013", "Vitamine C 500mg", "Vitamines & compléments", "MedLine International",
     "1.90", 250, 50, 18, True, [(20, 40, "VENTE"), (9, 60, "VENTE"), (2, 30, "VENTE")]),  # EXPIRING
    ("MED-014", "Vitamine D 1000UI", "Vitamines & compléments", "PharmaDist",
     "3.40", 180, 30, 500, True, [(13, 20, "VENTE"), (6, 15, "VENTE")]),
    ("MED-015", "Fer + Acide folique", "Vitamines & compléments", "MedSupply SARL",
     "2.60", 12, 30, 120, True, [(15, 5, "VENTE")]),  # LOW
    # --- Matériel médical ---
    ("MED-016", "Seringue 5ml stérile", "Matériel médical", "MedLine International",
     "0.35", 500, 100, None, True, [(22, 80, "VENTE"), (12, 100, "VENTE"), (4, 60, "VENTE")]),
    ("MED-017", "Compresses stériles 10x10", "Matériel médical", "MedLine International",
     "0.90", 300, 50, None, True, [(18, 40, "VENTE"), (8, 30, "VENTE")]),
    ("MED-018", "Gants latex taille M", "Matériel médical", "MedLine International",
     "0.25", 1000, 200, None, True, [(20, 150, "VENTE"), (10, 100, "VENTE")]),
    ("MED-019", "Thermomètre digital", "Matériel médical", "BioPharma",
     "12.50", 25, 10, None, True, [(15, 3, "VENTE")]),
    ("MED-020", "Tensiomètre électronique", "Matériel médical", "MedSupply SARL",
     "45.00", 5, 8, None, True, [(10, 1, "VENTE")]),  # LOW
    # --- Hygiène ---
    ("MED-021", "Gel hydroalcoolique 500ml", "Hygiène", "BioPharma",
     "3.80", 80, 20, 365, True, [(19, 15, "VENTE"), (7, 20, "VENTE")]),
    ("MED-022", "Masques FFP2 (boîte 50)", "Hygiène", "MedLine International",
     "18.00", 600, 100, None, True, [(21, 50, "VENTE"), (9, 40, "VENTE")]),
    ("MED-023", "Alcool 70° 1L", "Hygiène", "PharmaDist",
     "2.50", 150, 30, 500, True, [(14, 20, "VENTE"), (5, 15, "VENTE")]),
    ("MED-024", "Bétadine 125ml", "Hygiène", "MedSupply SARL",
     "4.90", 60, 15, 20, True, [(16, 10, "VENTE"), (6, 8, "VENTE")]),  # EXPIRING
    # --- Produit désactivé (pour tester les filtres INACTIVE) ---
    ("MED-999", "Ancien produit (désactivé)", "Analgésiques", "MedSupply SARL",
     "1.00", 50, 10, 100, False, []),
]


class Command(BaseCommand):
    help = "Crée un jeu de données de démonstration pour PharmaStock."

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Efface les données de démonstration avant de les recréer.",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            self._clear()

        with transaction.atomic():
            users = self._create_users()
            categories = self._create_categories()
            suppliers = self._create_suppliers()
            self._create_products_and_movements(users, categories, suppliers)

        self.stdout.write(self.style.SUCCESS("\n=== Seed terminé avec succès ==="))
        self.stdout.write(f"  Utilisateurs  : {User.objects.count()}")
        self.stdout.write(f"  Catégories    : {Categorie.objects.count()}")
        self.stdout.write(f"  Fournisseurs  : {Fournisseur.objects.count()}")
        self.stdout.write(f"  Produits      : {Produit.objects.count()}")
        self.stdout.write(f"  Entrées       : {EntreeStock.objects.count()}")
        self.stdout.write(f"  Sorties       : {SortieStock.objects.count()}")
        self.stdout.write(f"  Entrées audit : {AuditLog.objects.count()}")

    # ============================================================
    # Efface les données de démo (garde le superuser "admin")
    # ============================================================
    def _clear(self):
        self.stdout.write(self.style.WARNING("Effacement des données de démo..."))
        SortieStock.objects.all().delete()
        EntreeStock.objects.all().delete()
        AuditLog.objects.all().delete()
        Produit.objects.all().delete()
        Fournisseur.objects.all().delete()
        Categorie.objects.all().delete()
        # On supprime uniquement les utilisateurs de démo (pas le superuser admin)
        demo_usernames = [u["username"] for u in DEMO_USERS]
        User.objects.filter(username__in=demo_usernames).delete()
        self.stdout.write("  → base nettoyée")

    # ============================================================
    # Crée les utilisateurs de démo
    # ============================================================
    def _create_users(self):
        users = {}
        # admin (superuser) doit exister ; sinon on le crée
        admin, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@pharmastock.local",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "first_name": "Admin",
                "last_name": "PharmaStock",
            },
        )
        if created:
            admin.set_password("adminpass123")
            admin.save()
            self.stdout.write(self.style.SUCCESS("  + admin créé (mdp: adminpass123)"))
        else:
            # S'assurer que le rôle est ADMIN
            if admin.role != User.Role.ADMIN:
                admin.role = User.Role.ADMIN
                admin.save()
            self.stdout.write("  = admin existe déjà (inchangé)")
        users["admin"] = admin

        for spec in DEMO_USERS:
            user, created = User.objects.get_or_create(
                username=spec["username"],
                defaults={
                    "email": spec["email"],
                    "role": spec["role"],
                    "first_name": spec["first_name"],
                    "last_name": spec["last_name"],
                },
            )
            if created:
                user.set_password(spec["password"])
                user.save()
                self.stdout.write(
                    self.style.SUCCESS(
                        f"  + {spec['username']} créé (mdp: {spec['password']})"
                    )
                )
            else:
                self.stdout.write(f"  = {spec['username']} existe déjà")
            users[spec["username"]] = user
        return users

    # ============================================================
    # Crée les catégories
    # ============================================================
    def _create_categories(self):
        cats = {}
        for name, description in DEMO_CATEGORIES:
            cat, created = Categorie.objects.get_or_create(
                name=name, defaults={"description": description}
            )
            cats[name] = cat
            if created:
                self.stdout.write(self.style.SUCCESS(f"  + catégorie : {name}"))
        return cats

    # ============================================================
    # Crée les fournisseurs
    # ============================================================
    def _create_suppliers(self):
        suppliers = {}
        for spec in DEMO_SUPPLIERS:
            supplier, created = Fournisseur.objects.get_or_create(
                name=spec["name"], defaults=spec
            )
            suppliers[spec["name"]] = supplier
            if created:
                self.stdout.write(self.style.SUCCESS(f"  + fournisseur : {spec['name']}"))
        return suppliers

    # ============================================================
    # Crée les produits + mouvements (entrées initiales + sorties)
    # ============================================================
    def _create_products_and_movements(self, users, categories, suppliers):
        today = timezone.now().date()
        gest = users["gestionnaire"]
        pharma = users["pharmacien"]

        for spec in DEMO_PRODUCTS:
            (code, name, cat_name, sup_name, price,
             final_stock, reorder, expiry_offset, is_active, exits) = spec

            if Produit.objects.filter(code=code).exists():
                self.stdout.write(f"  = produit {code} existe déjà")
                continue

            expiry_date = None
            if expiry_offset is not None:
                expiry_date = today + timedelta(days=expiry_offset)

            product = Produit.objects.create(
                code=code,
                name=name,
                description="",
                unit_price=Decimal(price),
                stock_qty=0,  # sera incrémenté par les mouvements
                reorder_level=reorder,
                expiry_date=expiry_date,
                is_active=is_active,
                category=categories[cat_name],
                supplier=suppliers[sup_name],
            )

            # Produit inactif : on met juste le stock final sans mouvement
            if not is_active:
                product.stock_qty = final_stock
                product.save(update_fields=["stock_qty"])
                self.stdout.write(f"  + produit inactif {code}")
                continue

            # Calcul de la quantité d'entrée initiale :
            # stock_final = entrée_initiale - somme(sorties)
            total_exits = sum(qty for _, qty, _ in exits)
            entry_qty = final_stock + total_exits

            # Entrée initiale datée d'il y a 30 jours
            entry_date = timezone.now() - timedelta(days=30)
            entry = EntreeStock.objects.create(
                product=product,
                quantity=entry_qty,
                unit_price=product.unit_price * Decimal("0.7"),
                user=gest,
                supplier=product.supplier,
                note="Approvisionnement initial",
            )
            EntreeStock.objects.filter(pk=entry.pk).update(date=entry_date)
            product.stock_qty += entry_qty

            # Audit de l'entrée initiale
            entry_audit = AuditLog.objects.create(
                user=gest,
                action=AuditLog.Action.CREATE,
                entity="entree_stock",
                entity_id=entry.id,
                new_value={
                    "product_id": product.id,
                    "product_code": product.code,
                    "quantity": entry_qty,
                    "stock_before": 0,
                    "stock_after": entry_qty,
                },
                ip="127.0.0.1",
            )
            AuditLog.objects.filter(pk=entry_audit.pk).update(timestamp=entry_date)

            # Sorties
            stock_before = product.stock_qty
            for days_ago, qty, reason in exits:
                exit_date = timezone.now() - timedelta(days=days_ago)
                # acteur : pharmacien pour VENTE, gestionnaire sinon
                actor = pharma if reason == "VENTE" else gest
                sortie = SortieStock.objects.create(
                    product=product,
                    quantity=qty,
                    reason=reason,
                    user=actor,
                    note="",
                )
                SortieStock.objects.filter(pk=sortie.pk).update(date=exit_date)
                product.stock_qty -= qty

                audit_out = AuditLog.objects.create(
                    user=actor,
                    action=AuditLog.Action.CREATE,
                    entity="sortie_stock",
                    entity_id=sortie.id,
                    new_value={
                        "product_id": product.id,
                        "product_code": product.code,
                        "quantity": qty,
                        "reason": reason,
                        "stock_before": stock_before,
                        "stock_after": product.stock_qty,
                    },
                    ip="127.0.0.1",
                )
                AuditLog.objects.filter(pk=audit_out.pk).update(timestamp=exit_date)
                stock_before = product.stock_qty

            product.save(update_fields=["stock_qty"])
            self.stdout.write(
                f"  + produit {code} (stock final: {product.stock_qty})"
            )
