# Frontend Plan — React (Vite)

## Setup

- **Bundler**: Vite 6
- **React**: 18.x
- **Routing**: React Router DOM v7
- **HTTP**: Axios (with credentials)
- **Styling**: Vanilla CSS with CSS custom properties
- **Rich Text Editor**: React-Quill (for editing generated posts)
- **Icons**: Lucide React (lightweight, tree-shakeable)

---

## Page & Component Architecture

### Pages

```
src/pages/
├── public/
│   ├── BlogListPage.jsx        # Public blog listing
│   ├── BlogPostPage.jsx        # Public single post view
│   └── NotFoundPage.jsx        # 404
├── admin/
│   ├── LoginPage.jsx           # Admin login form
│   ├── DashboardPage.jsx       # Overview + analytics summary
│   ├── GeneratePage.jsx        # AI post generation form
│   ├── PostListPage.jsx        # Manage all posts (table)
│   ├── PostEditPage.jsx        # Edit post (rich text editor)
│   └── AnalyticsPage.jsx       # Detailed analytics view
```

### Components

```
src/components/
├── layout/
│   ├── PublicLayout.jsx        # Header + footer for public pages
│   ├── AdminLayout.jsx         # Sidebar + header for admin pages
│   ├── Header.jsx              # Public site header
│   ├── Footer.jsx              # Public site footer
│   └── Sidebar.jsx             # Admin sidebar navigation
├── blog/
│   ├── PostCard.jsx            # Blog post preview card
│   ├── PostContent.jsx         # Rendered post content (HTML)
│   ├── SourcesList.jsx         # Cited sources display
│   └── FeedbackButtons.jsx     # Like/Dislike buttons
├── admin/
│   ├── GenerateForm.jsx        # AI generation prompt form
│   ├── PostEditor.jsx          # Rich text editor wrapper
│   ├── PostTable.jsx           # Posts management table
│   ├── StatusBadge.jsx         # Draft/Published/Archived badge
│   └── StatsCard.jsx           # Analytics stat card
├── common/
│   ├── Button.jsx              # Reusable button
│   ├── Input.jsx               # Reusable input
│   ├── Loader.jsx              # Loading spinner / skeleton
│   ├── Modal.jsx               # Confirmation modal
│   └── Toast.jsx               # Notification toast
```

---

## Routing Structure

```jsx
<BrowserRouter>
  <Routes>
    {/* Public Routes */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<BlogListPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
    </Route>

    {/* Admin Routes */}
    <Route path="/admin/login" element={<LoginPage />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/admin/generate" element={<GeneratePage />} />
        <Route path="/admin/posts" element={<PostListPage />} />
        <Route path="/admin/posts/:id/edit" element={<PostEditPage />} />
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
      </Route>
    </Route>

    <Route path="*" element={<NotFoundPage />} />
  </Routes>
</BrowserRouter>
```

---

## State Management

### AuthContext
```
- user: {id, username, email} | null
- isAuthenticated: boolean
- isLoading: boolean
- login(credentials) → void
- logout() → void
- checkAuth() → void
```

### PostContext (optional — may use local state per page)
```
- posts: BlogPost[]
- currentPost: BlogPost | null
- isGenerating: boolean
- generatePost(prompt) → BlogPost
- updatePost(id, data) → BlogPost
- publishPost(id) → void
```

---

## Key User Interactions

### Generate Page Flow
1. Admin enters topic/keywords in a text area
2. Optionally selects: tone (professional, casual, technical), word count range
3. Clicks **"Generate Draft"**
4. Loading state with progress animation
5. Generated post appears in a **preview pane** below
6. Admin can:
   - **Edit** → opens in rich-text editor (PostEditPage)
   - **Regenerate** → re-runs with same/modified prompt
   - **Save as Draft** → saves to database
   - **Publish** → saves and publishes immediately

### Post Edit Flow
1. Rich-text editor pre-filled with generated content
2. Admin edits title, content, excerpt
3. Sources are shown in an editable list
4. Status selector: Draft / Published
5. Click **Save** or **Publish**

### Public Blog Flow
1. Clean, modern blog listing with post cards
2. Click a card → full post view
3. Post shows: title, author, date, content, sources section
4. Like/Dislike buttons at the bottom
5. View count incremented on page load

---

## API Service Layer

```
src/services/
├── api.js              # Axios instance config
├── authService.js      # login, logout, getUser
├── postService.js      # CRUD + generate + publish
├── publicService.js    # Public posts + feedback
└── analyticsService.js # Analytics data
```

### Axios Instance
```javascript
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

// CSRF token interceptor for Django
api.interceptors.request.use(config => {
  const csrfToken = getCookie('csrftoken');
  if (csrfToken) config.headers['X-CSRFToken'] = csrfToken;
  return config;
});
```

---

## Design System (CSS Variables)

```css
:root {
  /* Colors */
  --color-primary: #6366f1;         /* Indigo */
  --color-primary-dark: #4f46e5;
  --color-primary-light: #a5b4fc;
  --color-secondary: #06b6d4;       /* Cyan */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;

  /* Neutrals */
  --color-bg: #0f172a;              /* Dark slate */
  --color-bg-secondary: #1e293b;
  --color-bg-card: #1e293b;
  --color-text: #f1f5f9;
  --color-text-secondary: #94a3b8;
  --color-border: #334155;

  /* Typography */
  --font-heading: 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;

  /* Spacing */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;

  /* Borders */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.3);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.4);

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease;
}
```

---

## Responsive Breakpoints

```css
/* Mobile first */
/* sm: 640px  */
/* md: 768px  */
/* lg: 1024px */
/* xl: 1280px */
```
