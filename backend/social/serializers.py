
from rest_framework import serializers
from .models import Post, Comment
from django.contrib.auth.models import User
from .models import Post, Comment, Profile


class PostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = '__all__'
        read_only_fields = ['id', 'auteur', 'date_creation', 'likes']


class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = '__all__'
        read_only_fields = ['id', 'auteur', 'date_creation']



class ProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(
        source='user.id',
        read_only=True
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    date_inscription = serializers.DateTimeField(
        source='user.date_joined',
        read_only=True
    )

    class Meta:
        model = Profile
        fields = [
            'user_id',
            'username',
            'email',
            'bio',
            'date_inscription',
            'date_modification'
        ]

        read_only_fields = [
            'user_id',
            'username',
            'email',
            'date_inscription',
            'date_modification'
        ]

