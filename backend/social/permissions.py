from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAuthorOrReadOnly(BasePermission):
    """
    Autorise tout le monde à lire.
    Seul l'auteur peut modifier ou supprimer son contenu.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True

        return obj.auteur == request.user
