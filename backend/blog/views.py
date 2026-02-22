"""
API views for the blog application.
"""

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.db.models import Sum, Count
from django.db.models import F
from django.utils import timezone
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from slugify import slugify

from .models import BlogPost, PostFeedback
from .serializers import (
    UserSerializer,
    BlogPostListSerializer,
    BlogPostDetailSerializer,
    BlogPostCreateUpdateSerializer,
    GeneratePostSerializer,
    FeedbackSerializer,
    PublicPostListSerializer,
    PublicPostDetailSerializer,
)
from .services.ai_generator import generate_blog_post


# ──────────────────────────────────────────────
# Authentication Views
# ──────────────────────────────────────────────

class LoginView(APIView):
    """Handle admin login via session authentication."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username', '')
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'error': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return Response(UserSerializer(user).data)
        else:
            return Response(
                {'error': 'Invalid credentials.'},
                status=status.HTTP_401_UNAUTHORIZED
            )


class LogoutView(APIView):
    """Handle admin logout."""

    def post(self, request):
        logout(request)
        return Response({'message': 'Logged out successfully.'})


class CurrentUserView(APIView):
    """Return current authenticated user info."""

    def get(self, request):
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        return Response(
            {'error': 'Not authenticated.'},
            status=status.HTTP_401_UNAUTHORIZED
        )


# ──────────────────────────────────────────────
# AI Generation View
# ──────────────────────────────────────────────

class GeneratePostView(APIView):
    """Generate a blog post using AI from a topic/keyword prompt."""

    def post(self, request):
        serializer = GeneratePostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        topic = serializer.validated_data['topic']
        tone = serializer.validated_data.get('tone', 'professional')
        audience = serializer.validated_data.get('audience', 'general')
        word_count = serializer.validated_data.get('word_count', 800)

        try:
            result = generate_blog_post(
                topic=topic,
                tone=tone,
                audience=audience,
                word_count=word_count,
            )

            # Generate a unique slug
            base_slug = slugify(result['title'])
            slug = base_slug
            counter = 1
            while BlogPost.objects.filter(slug=slug).exists():
                slug = f'{base_slug}-{counter}'
                counter += 1

            # Create the blog post (as draft)
            post = BlogPost.objects.create(
                title=result['title'],
                slug=slug,
                content=result['content'],
                excerpt=result.get('excerpt', ''),
                meta_description=result.get('meta_description', ''),
                sources=result.get('sources', []),
                tags=result.get('tags', []),
                prompt_used=topic,
                ai_model_used=settings.OLLAMA_MODEL,
                generation_params={
                    'tone': tone,
                    'audience': audience,
                    'word_count': word_count,
                },
                author=request.user,
                status='draft',
            )

            return Response(
                BlogPostDetailSerializer(post).data,
                status=status.HTTP_201_CREATED
            )

        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': f'AI generation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ──────────────────────────────────────────────
# Admin Blog Post CRUD Views
# ──────────────────────────────────────────────

class PostListCreateView(generics.ListCreateAPIView):
    """List all posts or create a new one (admin only)."""
    queryset = BlogPost.objects.all()

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return BlogPostCreateUpdateSerializer
        return BlogPostListSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        # Filter by status if requested
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        # Search by title
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or delete a single post (admin only)."""
    queryset = BlogPost.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return BlogPostCreateUpdateSerializer
        return BlogPostDetailSerializer


class PublishPostView(APIView):
    """Publish a draft post."""

    def post(self, request, pk):
        try:
            post = BlogPost.objects.get(pk=pk)
            post.publish()
            return Response(BlogPostDetailSerializer(post).data)
        except BlogPost.DoesNotExist:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class UnpublishPostView(APIView):
    """Revert a published post to draft."""

    def post(self, request, pk):
        try:
            post = BlogPost.objects.get(pk=pk)
            post.unpublish()
            return Response(BlogPostDetailSerializer(post).data)
        except BlogPost.DoesNotExist:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


# ──────────────────────────────────────────────
# Public Blog Views (no auth required)
# ──────────────────────────────────────────────

class PublicPostListView(generics.ListAPIView):
    """List published blog posts for public consumption."""
    serializer_class = PublicPostListSerializer
    permission_classes = [permissions.AllowAny]
    queryset = BlogPost.objects.filter(status='published').order_by('-published_at')


class PublicPostDetailView(APIView):
    """Get a single published post by slug and increment view count."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        try:
            post = BlogPost.objects.get(slug=slug, status='published')
            # Increment view count atomically
            BlogPost.objects.filter(pk=post.pk).update(view_count=F('view_count') + 1)
            post.refresh_from_db()
            return Response(PublicPostDetailSerializer(post).data)
        except BlogPost.DoesNotExist:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class SubmitFeedbackView(APIView):
    """Submit like/dislike feedback on a published post."""
    permission_classes = [permissions.AllowAny]

    def post(self, request, slug):
        serializer = FeedbackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            post = BlogPost.objects.get(slug=slug, status='published')
        except BlogPost.DoesNotExist:
            return Response(
                {'error': 'Post not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        visitor_id = serializer.validated_data['visitor_id']
        feedback_type = serializer.validated_data['feedback_type']

        # Check if this visitor already voted
        existing = PostFeedback.objects.filter(
            post=post, visitor_id=visitor_id
        ).first()

        if existing:
            if existing.feedback_type == feedback_type:
                # Same vote — remove it (toggle off)
                existing.delete()
                # Decrement the counter
                if feedback_type == 'like':
                    BlogPost.objects.filter(pk=post.pk).update(like_count=F('like_count') - 1)
                else:
                    BlogPost.objects.filter(pk=post.pk).update(dislike_count=F('dislike_count') - 1)
                post.refresh_from_db()
                return Response({
                    'message': 'Feedback removed.',
                    'like_count': post.like_count,
                    'dislike_count': post.dislike_count,
                    'user_feedback': None,
                })
            else:
                # Different vote — switch it
                old_type = existing.feedback_type
                existing.feedback_type = feedback_type
                existing.save()
                # Update counters
                if feedback_type == 'like':
                    BlogPost.objects.filter(pk=post.pk).update(
                        like_count=F('like_count') + 1,
                        dislike_count=F('dislike_count') - 1,
                    )
                else:
                    BlogPost.objects.filter(pk=post.pk).update(
                        like_count=F('like_count') - 1,
                        dislike_count=F('dislike_count') + 1,
                    )
                post.refresh_from_db()
                return Response({
                    'message': 'Feedback updated.',
                    'like_count': post.like_count,
                    'dislike_count': post.dislike_count,
                    'user_feedback': feedback_type,
                })
        else:
            # New vote
            PostFeedback.objects.create(
                post=post,
                feedback_type=feedback_type,
                visitor_id=visitor_id,
            )
            if feedback_type == 'like':
                BlogPost.objects.filter(pk=post.pk).update(like_count=F('like_count') + 1)
            else:
                BlogPost.objects.filter(pk=post.pk).update(dislike_count=F('dislike_count') + 1)
            post.refresh_from_db()
            return Response({
                'message': 'Feedback recorded.',
                'like_count': post.like_count,
                'dislike_count': post.dislike_count,
                'user_feedback': feedback_type,
            }, status=status.HTTP_201_CREATED)


# ──────────────────────────────────────────────
# Analytics Views
# ──────────────────────────────────────────────

class AnalyticsOverviewView(APIView):
    """Aggregate analytics for the admin dashboard."""

    def get(self, request):
        posts = BlogPost.objects.all()
        total_posts = posts.count()
        published_posts = posts.filter(status='published').count()
        draft_posts = posts.filter(status='draft').count()

        aggregates = posts.aggregate(
            total_views=Sum('view_count'),
            total_likes=Sum('like_count'),
            total_dislikes=Sum('dislike_count'),
        )

        # Top performing posts (by views)
        top_posts = posts.filter(status='published').order_by('-view_count')[:5]

        return Response({
            'total_posts': total_posts,
            'published_posts': published_posts,
            'draft_posts': draft_posts,
            'total_views': aggregates['total_views'] or 0,
            'total_likes': aggregates['total_likes'] or 0,
            'total_dislikes': aggregates['total_dislikes'] or 0,
            'top_posts': BlogPostListSerializer(top_posts, many=True).data,
        })
