# Backend Plan — Django + DRF

## Django Project Setup

- Project name: `config`
- App: `blog`
- Python 3.11+, Django 5.x, DRF 3.15+
- CORS headers via `django-cors-headers`

---

## Database Models

### BlogPost

```python
class BlogPost(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    title           = models.CharField(max_length=300)
    slug            = models.SlugField(max_length=300, unique=True)
    content         = models.TextField()                    # HTML content
    excerpt         = models.TextField(max_length=500, blank=True)
    meta_description= models.CharField(max_length=160, blank=True)
    featured_image  = models.URLField(blank=True)           # Optional image URL
    status          = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    author          = models.ForeignKey(User, on_delete=models.CASCADE)

    # AI generation metadata
    prompt_used     = models.TextField(blank=True)          # Original prompt
    ai_model_used   = models.CharField(max_length=100, blank=True)
    sources         = models.JSONField(default=list, blank=True)  # [{title, url}]

    # Analytics
    view_count      = models.PositiveIntegerField(default=0)
    like_count      = models.PositiveIntegerField(default=0)
    dislike_count   = models.PositiveIntegerField(default=0)

    # Timestamps
    created_at      = models.DateTimeField(auto_now_add=True)
    updated_at      = models.DateTimeField(auto_now=True)
    published_at    = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
```

### PostFeedback

```python
class PostFeedback(models.Model):
    FEEDBACK_CHOICES = [
        ('like', 'Like'),
        ('dislike', 'Dislike'),
    ]

    post            = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name='feedbacks')
    feedback_type   = models.CharField(max_length=10, choices=FEEDBACK_CHOICES)
    visitor_id      = models.CharField(max_length=64)       # Browser fingerprint hash
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('post', 'visitor_id')            # One vote per visitor per post
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login/` | Admin login (session-based) |
| POST | `/api/auth/logout/` | Admin logout |
| GET | `/api/auth/user/` | Get current user info |

### Blog Posts (Admin — requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/posts/generate/` | Generate a post from a prompt |
| GET | `/api/posts/` | List all posts (with filters) |
| POST | `/api/posts/` | Create a post manually |
| GET | `/api/posts/{id}/` | Get post detail |
| PUT | `/api/posts/{id}/` | Update post |
| DELETE | `/api/posts/{id}/` | Delete post |
| POST | `/api/posts/{id}/publish/` | Publish a draft |
| POST | `/api/posts/{id}/unpublish/` | Unpublish a post |

### Public Blog (no auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/public/posts/` | List published posts |
| GET | `/api/public/posts/{slug}/` | Get published post by slug |
| POST | `/api/public/posts/{slug}/feedback/` | Submit like/dislike |

### Analytics (Admin — requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/overview/` | Aggregate stats |
| GET | `/api/analytics/posts/{id}/` | Per-post analytics |

---

## AI Generation Service (`blog/services/ai_generator.py`)

### Responsibilities
1. Accept a user prompt (topic + optional parameters)
2. Construct a detailed system prompt that produces:
   - A compelling, human-like title
   - An excerpt / meta description
   - Structured HTML content with `<h2>`, `<h3>`, `<p>`, `<ul>`, `<blockquote>`
   - Cited sources as a JSON array `[{title, url}]`
3. Call Google Gemini API (`gemini-2.0-flash` free tier)
4. Parse the structured response
5. Return a `BlogPost`-ready dict

### Prompt Engineering Strategy
The system prompt will instruct the AI to:
- Write in a **conversational, authoritative tone** (not robotic)
- Use **varied sentence structures** (short + long, questions, anecdotes)
- Include **transition words** and **personal insights**
- Cite **real, verifiable sources** with URLs
- Structure with proper HTML headings and paragraphs
- Avoid AI-typical phrases ("In conclusion", "It's important to note", "Delve")
- Add an engaging **hook** in the first paragraph
- End with a **thought-provoking closing**, not a generic summary

### Response Format
The AI will be asked to return a JSON object:
```json
{
  "title": "...",
  "excerpt": "...",
  "meta_description": "...",
  "content": "<h2>...</h2><p>...</p>...",
  "sources": [
    {"title": "Source Name", "url": "https://..."},
  ],
  "tags": ["tag1", "tag2"]
}
```

---

## Settings & Configuration

```python
# config/settings.py additions
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
CORS_ALLOWED_ORIGINS = ['http://localhost:5173']
CORS_ALLOW_CREDENTIALS = True

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 10,
}
```

---

## Dependencies (`requirements.txt`)

```
django>=5.0
djangorestframework>=3.15
django-cors-headers>=4.3
google-generativeai>=0.8
python-slugify>=8.0
python-dotenv>=1.0
```
