"""
DRF serializers for the blog API.
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import BlogPost, PostFeedback


class UserSerializer(serializers.ModelSerializer):
    """Minimal user info for auth responses."""

    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class BlogPostListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for post listings."""
    author_name = serializers.CharField(source='author.username', read_only=True)
    read_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'excerpt', 'status',
            'author_name', 'read_time',
            'view_count', 'like_count', 'dislike_count',
            'created_at', 'published_at', 'tags',
        ]


class BlogPostDetailSerializer(serializers.ModelSerializer):
    """Full serializer for post detail views."""
    author_name = serializers.CharField(source='author.username', read_only=True)
    read_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'content', 'excerpt', 'meta_description',
            'status', 'author', 'author_name', 'read_time',
            'prompt_used', 'ai_model_used', 'sources', 'tags', 'generation_params',
            'view_count', 'like_count', 'dislike_count',
            'created_at', 'updated_at', 'published_at',
        ]
        read_only_fields = ['author', 'view_count', 'like_count', 'dislike_count']


class BlogPostCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating posts."""

    class Meta:
        model = BlogPost
        fields = [
            'title', 'slug', 'content', 'excerpt', 'meta_description',
            'status', 'sources', 'tags',
            'prompt_used', 'ai_model_used', 'generation_params',
        ]

    def validate_slug(self, value):
        """Ensure slug uniqueness, excluding current instance on update."""
        qs = BlogPost.objects.filter(slug=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A post with this slug already exists.')
        return value


class GeneratePostSerializer(serializers.Serializer):
    """Input serializer for the AI generation endpoint."""
    topic = serializers.CharField(
        max_length=500,
        help_text='The topic, title, or keywords for the blog post'
    )
    tone = serializers.ChoiceField(
        choices=['professional', 'casual', 'technical', 'storytelling'],
        default='professional',
        required=False,
    )
    audience = serializers.ChoiceField(
        choices=['general', 'developers', 'business', 'beginners'],
        default='general',
        required=False,
    )
    word_count = serializers.IntegerField(
        min_value=300,
        max_value=3000,
        default=800,
        required=False,
    )


class FeedbackSerializer(serializers.Serializer):
    """Input serializer for the feedback (like/dislike) endpoint."""
    feedback_type = serializers.ChoiceField(choices=['like', 'dislike'])
    visitor_id = serializers.CharField(max_length=64)


class PublicPostListSerializer(serializers.ModelSerializer):
    """Serializer for public blog listing (minimal, published only)."""
    author_name = serializers.CharField(source='author.username', read_only=True)
    read_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'excerpt',
            'author_name', 'read_time', 'tags',
            'view_count', 'like_count', 'dislike_count',
            'published_at',
        ]


class PublicPostDetailSerializer(serializers.ModelSerializer):
    """Serializer for public single post view."""
    author_name = serializers.CharField(source='author.username', read_only=True)
    read_time = serializers.IntegerField(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'content', 'excerpt', 'meta_description',
            'author_name', 'read_time', 'sources', 'tags',
            'view_count', 'like_count', 'dislike_count',
            'published_at',
        ]
