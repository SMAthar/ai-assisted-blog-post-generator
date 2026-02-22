# AI-Assisted Blog Post Generator — MVP Overview

## Vision

An internal tool for admin users to generate high-quality, structured blog posts from a simple topic/keyword input. Posts should look authentic (with cited sources), provide reader-engagement analytics (like/dislike), and read naturally (not AI-generated).

---

## Core User Flows

### Admin (Content Creator)
1. Log in to the dashboard
2. Enter a topic, keywords, or a rough title
3. Optionally set tone, target audience, and word-count preferences
4. Click **Generate** → AI produces a structured draft with cited sources
5. Review, edit inline (rich-text editor), and **Publish**
6. View analytics: likes, dislikes, and view counts per post

### Reader (Public)
1. Browse published blog posts on a clean, responsive blog page
2. Read a full post with proper formatting, headings, and source citations
3. Provide feedback via Like / Dislike buttons (no login required, fingerprint-throttled)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Django 5.x + Django REST Framework |
| Frontend | React 18 (Vite) |
| AI Service | Google Gemini API (free tier) |
| Database | SQLite (dev) / PostgreSQL (prod-ready) |
| Styling | Vanilla CSS with CSS variables design system |
| Rich Text | React-Quill or TipTap (for post editing) |
| State Mgmt | React Context + useReducer |
| HTTP Client | Axios |

---

## Feature Scope (MVP)

| # | Feature | Priority |
|---|---------|----------|
| 1 | Admin authentication (Django built-in) | Must |
| 2 | Blog post generation from prompt via Gemini | Must |
| 3 | Source/citation inclusion in generated content | Must |
| 4 | Rich-text post editor for review & editing | Must |
| 5 | Publish / Unpublish / Draft states | Must |
| 6 | Public blog listing & detail pages | Must |
| 7 | Like / Dislike feedback system | Must |
| 8 | Post analytics dashboard (views, likes, dislikes) | Should |
| 9 | Prompt history / regeneration | Nice |
| 10 | SEO metadata auto-generation | Nice |

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│                   React Frontend                │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  Admin   │  │  Public  │  │  Analytics    │  │
│  │Dashboard │  │  Blog    │  │  Dashboard    │  │
│  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │
│       │              │                │          │
│       └──────────────┴────────────────┘          │
│                      │ Axios                     │
└──────────────────────┼───────────────────────────┘
                       │ REST API
┌──────────────────────┼───────────────────────────┐
│              Django Backend                      │
│  ┌───────────┐  ┌────────────┐  ┌─────────────┐  │
│  │  Auth     │  │  Blog API  │  │  AI Service │  │
│  │  Module   │  │  (DRF)     │  │  (Gemini)   │  │
│  └───────────┘  └────────────┘  └─────────────┘  │
│                      │                           │
│              ┌───────┴────────┐                   │
│              │   Database     │                   │
│              │   (SQLite)     │                   │
│              └────────────────┘                   │
└──────────────────────────────────────────────────┘
```

---

## Project Directory Structure

```
ai-assisted-blog-post-generator/
├── backend/                    # Django project
│   ├── config/                 # Django settings, urls, wsgi
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── blog/                   # Blog app
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── admin.py
│   │   └── services/
│   │       └── ai_generator.py # Gemini integration
│   ├── manage.py
│   └── requirements.txt
├── frontend/                   # React (Vite) project
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/           # API client
│   │   ├── context/
│   │   ├── hooks/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.js
└── development-plan/           # This folder
```
