import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import postService from '../../services/postService';
import { useToast } from '../../context/ToastContext';
import { Save, Send, ArrowLeft, Eye } from 'lucide-react';
import './PostEditPage.css';

export default function PostEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const quillModules = useMemo(() => ({
    toolbar: [
      [{ header: [2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['blockquote', 'code-block'],
      ['link', 'image'],
      ['clean'],
    ],
  }), []);

  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    meta_description: '',
    status: 'draft',
    sources: [],
    tags: [],
  });

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    try {
      const res = await postService.get(id);
      setPost(res.data);
      setForm({
        title: res.data.title || '',
        slug: res.data.slug || '',
        content: res.data.content || '',
        excerpt: res.data.excerpt || '',
        meta_description: res.data.meta_description || '',
        status: res.data.status || 'draft',
        sources: res.data.sources || [],
        tags: res.data.tags || [],
      });
    } catch {
      toast.error('Failed to load post.');
      navigate('/admin/posts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await postService.update(id, form);
      toast.success('Post saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.slug?.[0] || 'Failed to save.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      await postService.update(id, form);
      await postService.publish(id);
      toast.success('Post published!');
      navigate('/admin/posts');
    } catch {
      toast.error('Failed to publish.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveSource = (idx) => {
    setForm((prev) => ({
      ...prev,
      sources: prev.sources.filter((_, i) => i !== idx),
    }));
  };

  const handleAddSource = () => {
    setForm((prev) => ({
      ...prev,
      sources: [...prev.sources, { title: '', url: '' }],
    }));
  };

  const handleSourceChange = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      sources: prev.sources.map((s, i) =>
        i === idx ? { ...s, [field]: value } : s
      ),
    }));
  };

  if (isLoading) {
    return (
      <div className="fade-in">
        <div className="skeleton" style={{ height: 40, width: '50%', marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 400 }} />
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
          <button onClick={() => navigate('/admin/posts')} className="btn btn-ghost btn-icon">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">Edit Post</h1>
            <p className="page-subtitle">
              <span className={`badge badge-${form.status}`}>{form.status}</span>
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          {post?.status === 'published' && (
            <button
              className="btn btn-ghost"
              onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
            >
              <Eye size={16} /> View
            </button>
          )}
          <button className="btn btn-secondary" onClick={handleSave} disabled={isSaving}>
            <Save size={16} /> Save
          </button>
          {form.status !== 'published' && (
            <button className="btn btn-success" onClick={handlePublish} disabled={isSaving}>
              <Send size={16} /> Publish
            </button>
          )}
        </div>
      </div>

      <div className="editor-layout">
        <div className="editor-main">
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input title-input"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Post title"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Content</label>
            <div className="quill-wrapper">
              <ReactQuill
                theme="snow"
                value={form.content}
                onChange={(value) => handleChange('content', value)}
                modules={quillModules}
                placeholder="Write your blog post content here..."
              />
            </div>
          </div>
        </div>

        <div className="editor-sidebar">
          <div className="sidebar-section">
            <div className="form-group">
              <label className="form-label">Slug</label>
              <input
                type="text"
                className="form-input"
                value={form.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Excerpt</label>
              <textarea
                className="form-textarea"
                value={form.excerpt}
                onChange={(e) => handleChange('excerpt', e.target.value)}
                rows={3}
                placeholder="Brief summary..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Meta Description</label>
              <input
                type="text"
                className="form-input"
                value={form.meta_description}
                onChange={(e) => handleChange('meta_description', e.target.value)}
                placeholder="SEO description (max 155 chars)"
                maxLength={155}
              />
              <small className="char-count">
                {form.meta_description.length}/155
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <input
                type="text"
                className="form-input"
                value={form.tags.join(', ')}
                onChange={(e) =>
                  handleChange('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))
                }
                placeholder="tag1, tag2, tag3"
              />
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-section-title">Sources</h3>
            {form.sources.map((source, idx) => (
              <div key={idx} className="source-item">
                <input
                  type="text"
                  className="form-input"
                  value={source.title}
                  onChange={(e) => handleSourceChange(idx, 'title', e.target.value)}
                  placeholder="Source title"
                />
                <input
                  type="url"
                  className="form-input"
                  value={source.url}
                  onChange={(e) => handleSourceChange(idx, 'url', e.target.value)}
                  placeholder="https://..."
                />
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleRemoveSource(idx)}
                  style={{ color: 'var(--color-danger)' }}
                >
                  Remove
                </button>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={handleAddSource}>
              + Add Source
            </button>
          </div>

          {post?.prompt_used && (
            <div className="sidebar-section">
              <h3 className="sidebar-section-title">Generation Info</h3>
              <p className="prompt-info">
                <strong>Prompt:</strong> {post.prompt_used}
              </p>
              <p className="prompt-info">
                <strong>Model:</strong> {post.ai_model_used}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
