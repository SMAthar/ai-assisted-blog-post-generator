"""
URL routing for the blog API.
"""

from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('auth/login/', views.LoginView.as_view(), name='auth-login'),
    path('auth/logout/', views.LogoutView.as_view(), name='auth-logout'),
    path('auth/user/', views.CurrentUserView.as_view(), name='auth-user'),

    # AI Generation
    path('posts/generate/', views.GeneratePostView.as_view(), name='post-generate'),

    # Admin Post CRUD
    path('posts/', views.PostListCreateView.as_view(), name='post-list-create'),
    path('posts/<int:pk>/', views.PostDetailView.as_view(), name='post-detail'),
    path('posts/<int:pk>/publish/', views.PublishPostView.as_view(), name='post-publish'),
    path('posts/<int:pk>/unpublish/', views.UnpublishPostView.as_view(), name='post-unpublish'),

    # Public Blog
    path('public/posts/', views.PublicPostListView.as_view(), name='public-post-list'),
    path('public/posts/<slug:slug>/', views.PublicPostDetailView.as_view(), name='public-post-detail'),
    path('public/posts/<slug:slug>/feedback/', views.SubmitFeedbackView.as_view(), name='post-feedback'),

    # Analytics
    path('analytics/overview/', views.AnalyticsOverviewView.as_view(), name='analytics-overview'),
]
