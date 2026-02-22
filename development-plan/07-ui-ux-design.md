# UI/UX Design Plan

## Design Philosophy

**"Premium, Modern, Dark"** — A sleek dark-mode interface that feels like a professional content creation tool, with a clean public blog that prioritizes readability.

---

## Admin Interface

### Login Page
- Centered card on a gradient dark background
- Logo / app name at top
- Email + password fields with floating labels
- Primary gradient button (indigo → purple)
- Subtle glow animation on focus

### Dashboard
- **Layout**: Fixed sidebar (260px) + scrollable main content
- **Sidebar**: Dark glass morphism panel with nav links + icons
  - Dashboard, Generate, Posts, Analytics, Logout
  - Active state: highlighted with primary color
- **Stats Row**: 4 cards in a grid (Total Posts, Published, Total Views, Total Likes)
  - Each card: icon + number + label, subtle gradient border
- **Recent Posts**: Table with status badges, quick actions

### Generate Page
- **Prompt Section**: Large textarea with placeholder text
- **Options Row**: Tone selector (dropdown), Audience (dropdown), Word Count (slider)
- **Generate Button**: Large, prominent, with sparkle/AI icon
- **Loading State**: Animated gradient shimmer with "AI is writing..." text
- **Preview**: Full rendered post below with action bar
  - Action bar: "Edit" | "Regenerate" | "Save Draft" | "Publish"

### Post Editor
- **Two-column layout**: Editor (left 60%) + Preview/Settings (right 40%)
- **Editor**: React-Quill with custom toolbar (headings, bold, italic, lists, links, images, blockquotes)
- **Settings Panel**: Title, Slug, Excerpt, Meta Description, Status, Sources list
- **Save/Publish Buttons**: Sticky at top

### Post List
- **Table layout**: Title, Status (badge), Created, Views, Likes, Actions
- **Status badges**: Draft (gray), Published (green), Archived (amber)
- **Actions**: Edit, View, Publish/Unpublish, Delete (with confirmation)
- **Filters**: Status filter tabs, Search bar

### Analytics
- **Overview cards**: Same as dashboard but with more detail
- **Posts table**: Sortable by views, likes, dislikes, engagement ratio
- **Per-post detail**: Bar showing likes vs dislikes, view trend

---

## Public Blog

### Blog Listing
- **Layout**: Max-width 1200px, centered
- **Header**: Clean navbar with blog name + minimal navigation
- **Grid**: 2-column grid of post cards (1 col on mobile)
- **Post Card**: 
  - Featured image (or gradient placeholder)
  - Title (bold, large)
  - Excerpt (2 lines, faded)
  - Date + Read time
  - Hover: subtle lift + shadow animation

### Blog Post
- **Layout**: Max-width 800px for content, centered (optimal reading width)
- **Typography**: 
  - Title: 2.5rem, bold, Inter
  - Body: 1.125rem, line-height 1.8, Inter
  - Headings: 1.5rem (h2), 1.25rem (h3)
  - Blockquotes: Left border, italic, slightly indented
- **Sources Section**: Clean card at bottom, "Sources & References" heading
  - List of clickable source links with titles
- **Feedback Section**: 
  - "Was this helpful?" text
  - Like (thumbs up) / Dislike (thumbs down) buttons
  - Click animation (small pop + color fill)
  - Count display next to each button
  - One-vote-per-visitor enforcement (buttons dim after voting)
- **Meta**: Author name, published date, read time at top

---

## Micro-Animations

1. **Button hover**: Scale 1.02 + shadow increase
2. **Card hover**: Translate Y -2px + shadow deepens
3. **Like/Dislike click**: Brief scale pop (1.0 → 1.3 → 1.0) + color fill
4. **Generate loading**: Shimmer gradient sweep across preview area
5. **Page transitions**: Fade in (opacity 0 → 1, translateY 10px → 0)
6. **Toast notifications**: Slide in from top-right, auto-dismiss
7. **Sidebar active item**: Smooth background-color transition
8. **Status badge**: Subtle pulse on status change

---

## Typography Scale

```
Title (h1):     2.5rem / 700 / 1.2 line-height
Heading (h2):   1.75rem / 600 / 1.3
Subheading (h3): 1.25rem / 600 / 1.4
Body:           1rem / 400 / 1.6
Body Large:     1.125rem / 400 / 1.8  (blog content)
Small:          0.875rem / 400 / 1.5
Caption:        0.75rem / 500 / 1.4
```

---

## Color Usage

| Context | Color | Usage |
|---------|-------|-------|
| Primary Actions | `#6366f1` (Indigo) | Buttons, links, active states |
| Secondary | `#06b6d4` (Cyan) | Accents, highlights |
| Success | `#10b981` (Emerald) | Published status, success toasts |
| Warning | `#f59e0b` (Amber) | Archived status, warnings |
| Danger | `#ef4444` (Red) | Delete buttons, error states |
| Like | `#10b981` (Green) | Like button active |
| Dislike | `#ef4444` (Red) | Dislike button active |
| Background | `#0f172a` → `#1e293b` | Page + card backgrounds |
| Text | `#f1f5f9` / `#94a3b8` | Primary / secondary text |
