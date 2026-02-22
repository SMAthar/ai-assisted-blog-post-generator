"""
Django admin customization for blog models.
"""

from django.contrib import admin
from .models import BlogPost, PostFeedback


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ['title', 'status', 'author', 'view_count', 'like_count', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['title', 'content']
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ['view_count', 'like_count', 'dislike_count', 'created_at', 'updated_at']


@admin.register(PostFeedback)
class PostFeedbackAdmin(admin.ModelAdmin):
    list_display = ['post', 'feedback_type', 'visitor_id', 'created_at']
    list_filter = ['feedback_type', 'created_at']
