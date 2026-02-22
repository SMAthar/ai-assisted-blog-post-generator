# Implementation Phases

## Phase 1: Project Scaffolding (~30 min)

### Backend
- [ ] Create Django project (`config`) and app (`blog`)
- [ ] Install dependencies (`requirements.txt`)
- [ ] Configure settings: CORS, DRF, static files, `.env` support
- [ ] Set up `.env` file with `GEMINI_API_KEY`
- [ ] Create superuser for admin access

### Frontend
- [ ] Create Vite + React project
- [ ] Install dependencies (axios, react-router-dom, react-quill, lucide-react)
- [ ] Set up project structure (pages, components, services, context, styles)
- [ ] Configure Vite proxy or CORS for API calls
- [ ] Set up CSS design system (variables, resets, base styles)

---

## Phase 2: Backend Core (~1.5 hours)

### Models & Migrations
- [ ] Implement `BlogPost` model
- [ ] Implement `PostFeedback` model
- [ ] Run migrations
- [ ] Register models in Django admin

### AI Service
- [ ] Implement `ai_generator.py` with Gemini integration
- [ ] Write the system prompt and user prompt templates
- [ ] Parse and validate AI response JSON
- [ ] Error handling and retries

### API Endpoints
- [ ] Authentication views (login, logout, user check)
- [ ] Blog CRUD serializers and views
- [ ] Generate endpoint (calls AI service)
- [ ] Publish/Unpublish actions
- [ ] Public blog list and detail views
- [ ] Feedback endpoint (like/dislike with visitor_id)
- [ ] Analytics endpoint (aggregated stats)
- [ ] Wire up URL patterns

### Testing
- [ ] Test AI service with a sample prompt
- [ ] Test all API endpoints via Django shell or Postman

---

## Phase 3: Frontend — Admin Interface (~2 hours)

### Auth
- [ ] Login page with form validation
- [ ] AuthContext for session management
- [ ] ProtectedRoute component
- [ ] Logout functionality

### Generate Page
- [ ] Prompt input form (topic, tone, audience, word count)
- [ ] Loading state with AI generation animation
- [ ] Preview pane for generated content
- [ ] Action buttons: Edit, Regenerate, Save Draft, Publish

### Post Management
- [ ] Posts list page (table with status, date, actions)
- [ ] Post edit page with React-Quill editor
- [ ] Title, excerpt, sources editing
- [ ] Publish/Unpublish/Delete actions
- [ ] Status badges

### Dashboard
- [ ] Overview stats cards (total posts, published, total likes, total views)
- [ ] Recent posts list
- [ ] Quick action buttons

### Analytics
- [ ] Per-post performance (views, likes, dislikes)
- [ ] Sortable/filterable table
- [ ] Visual indicators (progress bars or simple charts)

---

## Phase 4: Frontend — Public Blog (~1 hour)

### Blog List
- [ ] Responsive grid of post cards
- [ ] Post card: title, excerpt, date, read time, image
- [ ] Pagination

### Blog Post Detail
- [ ] Full post rendering with proper typography
- [ ] Sources section with links
- [ ] Like/Dislike buttons with animation
- [ ] View count display
- [ ] Related posts (stretch goal)

### Layout
- [ ] Public header with navigation
- [ ] Footer with site info
- [ ] Responsive design

---

## Phase 5: Polish & Testing (~1 hour)

### UX Polish
- [ ] Loading skeletons
- [ ] Toast notifications for actions
- [ ] Confirmation dialogs for destructive actions
- [ ] Smooth page transitions
- [ ] Error states and empty states

### Responsive Design
- [ ] Mobile-friendly admin sidebar (collapsible)
- [ ] Mobile-optimized blog reading experience
- [ ] Touch-friendly buttons and interactions

### Testing
- [ ] End-to-end flow: login → generate → edit → publish → view on public blog
- [ ] Feedback system testing
- [ ] Error handling verification
- [ ] Cross-browser basic check

---

## Time Estimate Summary

| Phase | Time |
|-------|------|
| Phase 1: Scaffolding | ~30 min |
| Phase 2: Backend Core | ~1.5 hours |
| Phase 3: Admin Frontend | ~2 hours |
| Phase 4: Public Blog | ~1 hour |
| Phase 5: Polish & Testing | ~1 hour |
| **Total** | **~6 hours** |
