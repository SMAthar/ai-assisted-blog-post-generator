import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import postService from '../../services/postService';
import { useToast } from '../../context/ToastContext';
import {
  Plus,
  Pencil,
  Trash2,
  Send,
  ArchiveRestore,
  Eye,
  Search,
  Sparkles,
} from 'lucide-react';
import './PostListPage.css';
import ConfirmModal from '../../components/ui/ConfirmModal';

export default function PostListPage() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const toast = useToast();
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    loadPosts();
  }, [filter]);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filter) params.status = filter;
      if (search) params.search = search;
      const res = await postService.list(params);
      setPosts(res.data.results || res.data);
    } catch (err) {
      toast.error('Failed to load posts.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadPosts();
  };

  const handlePublish = async (id) => {
    try {
      await postService.publish(id);
      toast.success('Post published!');
      loadPosts();
    } catch {
      toast.error('Failed to publish.');
    }
  };

  const handleUnpublish = async (id) => {
    try {
      await postService.unpublish(id);
      toast.success('Post unpublished.');
      loadPosts();
    } catch {
      toast.error('Failed to unpublish.');
    }
  };

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await postService.delete(deleteTarget.id);
      toast.success('Post deleted.');
      loadPosts();
    } catch {
      toast.error('Failed to delete.');
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Posts</h1>
          <p className="page-subtitle">Manage your blog posts</p>
        </div>
        <Link to="/admin/generate" className="btn btn-primary">
          <Sparkles size={18} /> Generate New
        </Link>
      </div>

      <div className="posts-toolbar">
        <div className="filter-tabs">
          {['', 'draft', 'published', 'archived'].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'filter-tab-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f || 'All'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </div>

      {isLoading ? (
        <div className="table-container">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton" style={{ height: 56, marginBottom: 1 }} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>No posts found.</p>
          <Link to="/admin/generate" className="btn btn-primary">
            <Sparkles size={18} /> Create your first post
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Created</th>
                <th>Views</th>
                <th>Likes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="post-title-cell">
                    <Link to={`/admin/posts/${post.id}/edit`}>{post.title}</Link>
                  </td>
                  <td>
                    <span className={`badge badge-${post.status}`}>{post.status}</span>
                  </td>
                  <td className="text-muted">{formatDate(post.created_at)}</td>
                  <td>{post.view_count}</td>
                  <td>{post.like_count}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Edit"
                        onClick={() => navigate(`/admin/posts/${post.id}/edit`)}
                      >
                        <Pencil size={16} />
                      </button>
                      {post.status === 'published' && (
                        <button
                          className="btn btn-ghost btn-icon"
                          title="View"
                          onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                        >
                          <Eye size={16} />
                        </button>
                      )}
                      {post.status === 'draft' ? (
                        <button
                          className="btn btn-ghost btn-icon"
                          title="Publish"
                          onClick={() => handlePublish(post.id)}
                        >
                          <Send size={16} />
                        </button>
                      ) : post.status === 'published' ? (
                        <button
                          className="btn btn-ghost btn-icon"
                          title="Unpublish"
                          onClick={() => handleUnpublish(post.id)}
                        >
                          <ArchiveRestore size={16} />
                        </button>
                      ) : null}
                      <button
                        className="btn btn-ghost btn-icon"
                        title="Delete"
                        onClick={() => setDeleteTarget(post)}
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message={deleteTarget ? `"${deleteTarget.title}" will be permanently deleted. This cannot be undone.` : ''}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
