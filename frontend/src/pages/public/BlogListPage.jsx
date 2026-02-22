import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import publicService from '../../services/publicService';
import { Clock, Eye, ThumbsUp } from 'lucide-react';
import './BlogListPage.css';

export default function BlogListPage() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const res = await publicService.listPosts();
      setPosts(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      setIsLoading(false);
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
      <div className="container">
        <div className="blog-hero">
          <h1>The Blog</h1>
          <p>AI-crafted insights on topics that matter</p>
        </div>
        <div className="blog-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton post-card-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      <div className="blog-hero">
        <h1>The Blog</h1>
        <p>AI-crafted insights on topics that matter</p>
      </div>

      {posts.length === 0 ? (
        <div className="empty-state">
          <p>No blog posts published yet. Check back soon!</p>
        </div>
      ) : (
        <div className="blog-grid">
          {posts.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="post-card card">
              <div className="post-card-gradient" />
              <div className="post-card-content">
                {post.tags?.length > 0 && (
                  <div className="post-card-tags">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                )}
                <h2 className="post-card-title">{post.title}</h2>
                <p className="post-card-excerpt">{post.excerpt}</p>
                <div className="post-card-meta">
                  <span className="meta-item">
                    <Clock size={14} />
                    {post.read_time} min read
                  </span>
                  <span className="meta-item">
                    <Eye size={14} />
                    {post.view_count}
                  </span>
                  <span className="meta-item">
                    <ThumbsUp size={14} />
                    {post.like_count}
                  </span>
                </div>
                <div className="post-card-date">{formatDate(post.published_at)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
