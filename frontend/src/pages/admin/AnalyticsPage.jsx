import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import analyticsService from '../../services/analyticsService';
import {
  BarChart3,
  Eye,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
} from 'lucide-react';
import './AnalyticsPage.css';

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await analyticsService.getOverview();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Track your content performance</p>
          </div>
        </div>
        <div className="stats-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton stat-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  const posts = stats?.top_posts || [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Track your content performance</p>
        </div>
      </div>

      <div className="analytics-overview">
        <div className="analytics-stat card">
          <Eye size={20} className="analytics-stat-icon" />
          <span className="analytics-stat-value">{(stats?.total_views || 0).toLocaleString()}</span>
          <span className="analytics-stat-label">Total Views</span>
        </div>
        <div className="analytics-stat card">
          <ThumbsUp size={20} className="analytics-stat-icon" style={{ color: 'var(--color-success)' }} />
          <span className="analytics-stat-value">{(stats?.total_likes || 0).toLocaleString()}</span>
          <span className="analytics-stat-label">Total Likes</span>
        </div>
        <div className="analytics-stat card">
          <ThumbsDown size={20} className="analytics-stat-icon" style={{ color: 'var(--color-danger)' }} />
          <span className="analytics-stat-value">{(stats?.total_dislikes || 0).toLocaleString()}</span>
          <span className="analytics-stat-label">Total Dislikes</span>
        </div>
      </div>

      <div className="analytics-section">
        <h2 className="section-title">
          <TrendingUp size={20} />
          Post Performance
        </h2>

        {posts.length === 0 ? (
          <div className="empty-state">
            <p>No published posts yet. Generate your first post to see analytics here.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Dislikes</th>
                  <th>Engagement</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => {
                  const total = post.like_count + post.dislike_count;
                  const engagement = total > 0
                    ? Math.round((post.like_count / total) * 100)
                    : 0;

                  return (
                    <tr key={post.id}>
                      <td>
                        <Link to={`/admin/posts/${post.id}/edit`} className="post-link">
                          {post.title}
                        </Link>
                      </td>
                      <td>{post.view_count.toLocaleString()}</td>
                      <td style={{ color: 'var(--color-success)' }}>{post.like_count}</td>
                      <td style={{ color: 'var(--color-danger)' }}>{post.dislike_count}</td>
                      <td>
                        <div className="engagement-bar">
                          <div className="engagement-fill" style={{ width: `${engagement}%` }} />
                          <span className="engagement-text">{engagement}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
