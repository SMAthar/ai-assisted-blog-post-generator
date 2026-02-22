import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import publicService from '../../services/publicService';
import {
  Clock,
  Eye,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  ExternalLink,
  User,
  Calendar,
} from 'lucide-react';
import './BlogPostPage.css';

/**
 * Generate a simple visitor ID based on browser fingerprint.
 * Used to enforce one vote per visitor per post.
 */
function getVisitorId() {
  let id = localStorage.getItem('visitor_id');
  if (!id) {
    id = 'v_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('visitor_id', id);
  }
  return id;
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userFeedback, setUserFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  useEffect(() => {
    loadPost();
  }, [slug]);

  const loadPost = async () => {
    try {
      const res = await publicService.getPost(slug);
      setPost(res.data);
    } catch (err) {
      console.error('Failed to load post:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (type) => {
    if (feedbackLoading) return;
    setFeedbackLoading(true);
    try {
      const res = await publicService.submitFeedback(slug, {
        feedback_type: type,
        visitor_id: getVisitorId(),
      });
      setPost((prev) => ({
        ...prev,
        like_count: res.data.like_count,
        dislike_count: res.data.dislike_count,
      }));
      setUserFeedback(res.data.user_feedback);
    } catch (err) {
      console.error('Feedback failed:', err);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="container blog-post-container">
        <div className="skeleton" style={{ height: 48, width: '70%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 20, width: '30%', marginBottom: 48 }} />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton" style={{ height: 18, marginBottom: 10, width: `${90 + Math.random() * 10}%` }} />
        ))}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container blog-post-container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <h2>Post not found</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="container blog-post-container fade-in">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to Blog
      </Link>

      <article className="blog-article">
        <header className="article-header">
          {post.tags?.length > 0 && (
            <div className="article-tags">
              {post.tags.map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}

          <h1 className="article-title">{post.title}</h1>

          {post.excerpt && (
            <p className="article-excerpt">{post.excerpt}</p>
          )}

          <div className="article-meta">
            <span className="meta-item">
              <User size={14} /> {post.author_name}
            </span>
            <span className="meta-item">
              <Calendar size={14} /> {formatDate(post.published_at)}
            </span>
            <span className="meta-item">
              <Clock size={14} /> {post.read_time} min read
            </span>
            <span className="meta-item">
              <Eye size={14} /> {post.view_count} views
            </span>
          </div>
        </header>

        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Sources */}
        {post.sources?.length > 0 && (
          <section className="sources-section">
            <h2 className="sources-title">Sources & References</h2>
            <div className="sources-list">
              {post.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                >
                  <ExternalLink size={14} />
                  {source.title}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Feedback */}
        <section className="feedback-section">
          <h3 className="feedback-title">Was this article helpful?</h3>
          <div className="feedback-buttons">
            <button
              className={`feedback-btn feedback-like ${userFeedback === 'like' ? 'feedback-active' : ''}`}
              onClick={() => handleFeedback('like')}
              disabled={feedbackLoading}
            >
              <ThumbsUp size={22} />
              <span className="feedback-count">{post.like_count}</span>
            </button>
            <button
              className={`feedback-btn feedback-dislike ${userFeedback === 'dislike' ? 'feedback-active' : ''}`}
              onClick={() => handleFeedback('dislike')}
              disabled={feedbackLoading}
            >
              <ThumbsDown size={22} />
              <span className="feedback-count">{post.dislike_count}</span>
            </button>
          </div>
        </section>
      </article>
    </div>
  );
}
