# ============================================================
# Signaux d'audit — NON ACTIVÉS volontairement
#
# Choix architectural : la journalisation est faite
# explicitement dans les services.py de chaque module
# (create_user_account, create_produit, record_stock_in, etc.)
#
# Pourquoi pas de signaux post_save / post_delete ?
#   1. Un signal ne reçoit pas la requête HTTP → impossible de
#      savoir qui a fait l'action (utilisateur) ni son IP
#      sans hack de thread-local (fragile)
#   2. Un signal global crée des DOUBLONS avec la journalisation
#      déjà faite dans les services
#   3. La journalisation explicite est plus lisible et plus
#      facile à tester unitairement
#
# Si un jour on veut tracer un modèle qui n'a pas de service
# dédié, on pourra activer un signal ciblé ici en l'important
# depuis apps.py:ready().
# ============================================================