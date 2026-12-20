from django.urls import path
from .views import (
    PostListCreateView,
    PostDetailView,
    CommentListCreateView,
    CommentDetailView,
    RegisterView,
    ToggleLikeView,
    MyProfileView,
)

urlpatterns = [
    # Publications
    path('posts/', PostListCreateView.as_view(), name='post-list-create'),
    path('posts/<int:pk>/', PostDetailView.as_view(), name='post-detail'),

    # Commentaires
    path('comments/', CommentListCreateView.as_view(), name='comment-list-create'),
    path('comments/<int:pk>/', CommentDetailView.as_view(), name='comment-detail'),

    # Registerr
    path('register/', RegisterView.as_view(), name='register'),

    #Like
    path('posts/<int:pk>/like/', ToggleLikeView.as_view(), name='toggle-like'),

    #Profile
    path('profile/me/', MyProfileView.as_view(), name='my-profile'),
]