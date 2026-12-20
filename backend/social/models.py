from django.db import models
from django.contrib.auth.models import User


class Post(models.Model):
    auteur = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='posts'
    )
    titre = models.CharField(max_length=200)
    contenu = models.TextField()
    date_creation = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField(
        User,
        related_name='posts_likes',
        blank=True
    )

    def __str__(self):
        return self.titre


class Comment(models.Model):
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    auteur = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    contenu = models.TextField()
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Commentaire de {self.auteur.username}"



class Profile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    bio = models.TextField(
        max_length=500,
        blank=True,
        default=""
    )

    date_modification = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profil de {self.user.username}"
