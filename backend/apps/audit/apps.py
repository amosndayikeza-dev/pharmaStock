from django.apps import AppConfig


class AuditConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.audit"
    label = "audit"
    verbose_name = "Journal d'audit"

    def ready(self):
        # Les signaux seront branchés à l'étape audit :
        # from . import signals  # noqa: F401
        pass