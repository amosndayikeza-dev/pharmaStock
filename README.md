# 💊 PharmaStock

> Application web de gestion de stock pharmaceutique — Projet académique

**PharmaStock** est une application web complète de gestion de stock pharmaceutique destinée aux pharmacies d'officine, dépôts pharmaceutiques et services hospitaliers. Elle permet de gérer les produits, catégories, fournisseurs, mouvements de stock, utilisateurs avec des rôles différenciés, avec une traçabilité complète des actions et la génération de rapports PDF imprimables.

---

## 📋 Table des matières

- [💊 PharmaStock](#-pharmastock)
  - [📋 Table des matières](#-table-des-matières)
  - [✨ Fonctionnalités](#-fonctionnalités)
    - [🔐 Authentification \& gestion des accès](#-authentification--gestion-des-accès)
    - [📦 Gestion des produits](#-gestion-des-produits)
    - [🏷️ Catégories \& fournisseurs](#️-catégories--fournisseurs)
    - [🔄 Mouvements de stock](#-mouvements-de-stock)
    - [📜 Journal d'audit](#-journal-daudit)
    - [📊 Rapports PDF imprimables](#-rapports-pdf-imprimables)
    - [👥 Gestion des utilisateurs (Admin)](#-gestion-des-utilisateurs-admin)
    - [🚨 Centre d'alertes](#-centre-dalertes)
    - [🖥️ Tableau de bord](#️-tableau-de-bord)
    - [⚙️ Paramètres](#️-paramètres)
  - [🛠 Technologies utilisées](#-technologies-utilisées)
    - [Backend](#backend)
    - [Frontend](#frontend)
    - [Tests \& qualité](#tests--qualité)
    - [Outils](#outils)
  - [🏗 Architecture du projet](#-architecture-du-projet)
    - [Vue d'ensemble](#vue-densemble)

---

## ✨ Fonctionnalités

### 🔐 Authentification & gestion des accès
- Connexion par **JWT** (access token 30 min + refresh token 1 jour, rotation + blacklist)
- **4 rôles** hiérarchiques avec permissions différenciées :
  - **Administrateur** — Accès total (utilisateurs, audit, tout)
  - **Gestionnaire de stock** — Produits, catégories, fournisseurs, entrées, sorties, rapports
  - **Pharmacien / Vendeur** — Consultation produits + enregistrement des sorties
  - **Consultant** — Lecture seule + rapports
- Déconnexion sécurisée par blacklist du refresh token
- Changement de mot de passe en libre-service
- Compte actif/inactif (désactivation sans suppression physique)

### 📦 Gestion des produits
- CRUD complet (créer, lire, modifier, désactiver) sur les produits
- **Recherche multi-critères** : nom, code, catégorie, fournisseur, statut
- **Filtres par statut** : En stock / Stock bas / Bientôt périmé / Périmé / Inactif
- **Badges visuels colorés** et barres de progression du stock
- **Champs calculés** : `est_perime`, `est_bientot_perime` (≤ 90 jours), `est_stock_bas`
- **Désactivation logique** (`is_active = false`) : aucun produit n'est supprimé physiquement
- Association obligatoire à une **catégorie** et un **fournisseur**

### 🏷️ Catégories & fournisseurs
- CRUD complet sur les deux entités
- **Compteur automatique** de produits actifs par fournisseur
- Désactivation / réactivation des fournisseurs
- Recherche et filtres côté client

### 🔄 Mouvements de stock
- Enregistrement des **entrées** (approvisionnements fournisseurs)
- Enregistrement des **sorties** (ventes, dons, casses, péremptions, autres)
- **Contrôle de disponibilité** : une sortie > stock est refusée (400)
- **Transactions atomiques** (`transaction.atomic()`) : si une erreur survient, rien n'est écrit
- **Mise à jour automatique** du stock (`stock_qty`) à chaque mouvement
- **Vue unifiée** (`/api/stock/movements/`) combinant entrées et sorties avec filtres
- Interdiction des mouvements sur produits désactivés
- **Pagination serveur** (20 mouvements par page)

### 📜 Journal d'audit
- **Traçabilité complète** de toutes les actions sensibles :
  - `CREATE`, `UPDATE`, `DELETE`, `DEACTIVATE`, `ACTIVATE`, `LOGIN`, `LOGOUT`
- Enregistrement automatique : auteur, action, entité, ID, `old_value` et `new_value` (JSON), IP, horodatage
- **Consultation réservée aux administrateurs**
- **Filtres** : utilisateur, action, entité, période
- **Lignes dépliables** affichant les diffs JSON
- **Export CSV** (UTF-8 avec BOM pour Excel français)
- **Impression navigateur**

### 📊 Rapports PDF imprimables
5 rapports générés par **reportlab** :
- **Produits périmés** (`/api/reports/expired/`) — portrait
- **Produits bientôt périmés** (`/api/reports/expiring/?days=90`) — portrait
- **Mouvements hebdomadaires** (`/api/reports/weekly/?weeks=4`) — portrait
- **État du stock & valorisation** (`/api/reports/stock/`) — paysage
- **Historique par utilisateur** (`/api/reports/audit-by-user/?user=<id>`) — admin uniquement

Chaque rapport inclut :
- En-tête « PharmaStock » + titre + auteur + date/heure
- Tableau formaté avec palette de couleurs (charte de l'app)
- Ligne de totaux (le cas échéant)
- Pied de page + numéros de page

**Aperçu intégré** dans l'interface via iframe (vrai PDF), avec boutons **Actualiser / Imprimer / Télécharger**.

### 👥 Gestion des utilisateurs (Admin)
- Liste + recherche + filtres par rôle
- Création avec mot de passe temporaire (min. 8 caractères)
- Modification (email, rôle, statut actif)
- Désactivation / réactivation
- **Matrice des permissions** affichée en bas de page
- **Auto-désactivation impossible** (double garde front + back)

### 🚨 Centre d'alertes
- 4 KPI cliquables : Périmés / Bientôt périmés (≤ 30 j) / Stock bas / Rupture
- Filtres par bucket
- Actions rapides : **Enregistrer sortie (Péremption)** et **Réapprovisionner**
- Lignes colorées selon la sévérité (rouge / ambre)

### 🖥️ Tableau de bord
- 4 KPI principaux (Total produits, Valeur du stock, Alertes stock bas, Périmés)
- Bandeau sombre si des produits expirent dans les 30 jours
- 4 actions rapides
- **Graphique SVG** des mouvements sur 7 jours (entrées vertes / sorties ambre)
- Tableau des 5 produits critiques triés par sévérité

### ⚙️ Paramètres
- Profil : email éditable, username/rôle en lecture seule
- Changement de mot de passe (3 champs avec toggle visibility)
- Préférences : format de date, devise, seuils d'alerte (stockés en localStorage)
- Bandeau récapitulatif « Règles d'alerte actives »

---

## 🛠 Technologies utilisées

### Backend
| Technologie | Version | Rôle |
|---|---|---|
| **Python** | 3.12 | Langage backend |
| **Django** | 5.0.9 | Framework web |
| **Django REST Framework** | 3.15.2 | API REST |
| **djangorestframework-simplejwt** | 5.3.1 | Authentification JWT |
| **django-cors-headers** | 4.4.0 | Gestion CORS |
| **django-filter** | 24.3 | Filtres de recherche |
| **python-decouple** | 3.8 | Variables d'environnement |
| **reportlab** | 4.2.2 | Génération PDF |
| **SQLite** | (intégré) | Base de données |

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| **React** | 18.3 | Framework UI |
| **Vite** | 5.4 | Bundler + serveur de dev |
| **React Router** | 6.26 | Routage SPA |
| **Tailwind CSS** | 3.4 | Styling utilitaire |
| **Axios** | 1.7 | Client HTTP + intercepteurs JWT |
| **clsx + tailwind-merge** | 2.x | Fusion conditionnelle de classes |
| **Material Symbols** | (CDN) | Bibliothèque d'icônes |

### Tests & qualité
| Technologie | Rôle |
|---|---|
| **pytest** + **pytest-django** | Tests backend |
| **factory-boy** + **Faker** | Génération de données de test |
| **coverage** | Couverture de code |

### Outils
- **Git** — Versionnement
- **PlantUML** — Diagrammes (MCD, UML, séquences)
- **Stitch** — Génération du design system
- **Django Admin** — Back-office (bonus)

---

## 🏗 Architecture du projet

### Vue d'ensemble
