"""
Blog models for the AI-Assisted Blog Post Generator.
"""

from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class BlogPost(models.Model):
    """
    Represents a blog post, either AI-generated or manually created.
    Stores the content, metadata, AI generation info, and analytics.
    """

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    # Core content
    title = models.CharField(max_length=300)
    slug = models.SlugField(max_length=300, unique=True)
    content = models.TextField(help_text='HTML content of the post')
    excerpt = models.TextField(max_length=500, blank=True)
    meta_description = models.CharField(max_length=160, blank=True)

    # Status & ownership
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts')

    # AI generation metadata
    prompt_used = models.TextField(blank=True, help_text='Original prompt used for generation')
    ai_model_used = models.CharField(max_length=100, blank=True)
    sources = models.JSONField(default=list, blank=True, help_text='List of {title, url} dicts')
    tags = models.JSONField(default=list, blank=True, help_text='List of tag strings')
    generation_params = models.JSONField(
        default=dict, blank=True,
        help_text='Tone, audience, word_count params used during generation'
    )

    # Analytics counters
    view_count = models.PositiveIntegerField(default=0)
    like_count = models.PositiveIntegerField(default=0)
    dislike_count = models.PositiveIntegerField(default=0)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['status']),
            models.Index(fields=['-created_at']),
            models.Index(fields=['-published_at']),
        ]

    def __str__(self):
        return self.title

    def publish(self):
        """Set the post status to published and record the publish time."""
        self.status = 'published'
        self.published_at = timezone.now()
        self.save()

    def unpublish(self):
        """Revert the post to draft status."""
        self.status = 'draft'
        self.save()

    @property
    def read_time(self):
        """Estimate read time in minutes (average 200 words/min)."""
        from django.utils.html import strip_tags
        word_count = len(strip_tags(self.content).split())
        return max(1, round(word_count / 200))


class PostFeedback(models.Model):
    """
    Reader feedback (like/dislike) on a blog post.
    Enforces one vote per visitor per post via visitor_id.
    """

    FEEDBACK_CHOICES = [
        ('like', 'Like'),
        ('dislike', 'Dislike'),
    ]

    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name='feedbacks')
    feedback_type = models.CharField(max_length=10, choices=FEEDBACK_CHOICES)
    visitor_id = models.CharField(max_length=64, help_text='Browser fingerprint hash')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('post', 'visitor_id')

    def __str__(self):
        return f'{self.feedback_type} on "{self.post.title}" by {self.visitor_id[:8]}'
