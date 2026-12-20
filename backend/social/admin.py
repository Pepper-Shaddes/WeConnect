from django.contrib import admin
from .models import Post, Comment


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ('titre', 'auteur', 'date_creation')
    search_fields = ('titre', 'contenu', 'auteur__username')
    list_filter = ('date_creation',)


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('auteur', 'post', 'date_creation')
    search_fields = ('contenu', 'auteur__username')
    list_filter = ('date_creation',)