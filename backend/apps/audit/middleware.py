"""Middleware qui capture l'IP du client pour l'audit."""
import threading

_thread_locals = threading.local()


def get_current_ip():
    """Retourne l'IP du client de la requête en cours (ou None)."""
    return getattr(_thread_locals, "ip", None)


class CurrentRequestMiddleware:
    """Rend l'IP du client disponible globalement (thread-local)."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        xff = request.META.get("HTTP_X_FORWARDED_FOR")
        _thread_locals.ip = (
            xff.split(",")[0].strip() if xff else request.META.get("REMOTE_ADDR")
        )
        try:
            response = self.get_response(request)
        finally:
            _thread_locals.ip = None
        return response