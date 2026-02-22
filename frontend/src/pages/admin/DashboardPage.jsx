import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import analyticsService from '../../services/analyticsService';
import {
  FileText,
  Eye,
  ThumbsUp,
  Send,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import './DashboardPage.css';

export default function DashboardPage() {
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
      console.error('Failed to load stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Overview of your blog performance</p>
          </div>
        </div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton stat-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      icon: FileText,
      label: 'Total Posts',
      value: stats?.total_posts || 0,
      color: 'var(--color-primary)',
    },
    {
      icon: Send,
      label: 'Published',
      value: stats?.published_posts || 0,
      color: 'var(--color-success)',
    },
    {
      icon: Eye,
      label: 'Total Views',
      value: stats?.total_views || 0,
      color: 'var(--color-secondary)',
    },
    {
      icon: ThumbsUp,
      label: 'Total Likes',
      value: stats?.total_likes || 0,
      color: 'var(--color-warning)',
    },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your blog performance</p>
        </div>
        <Link to="/admin/generate" className="btn btn-primary">
          <Sparkles size={18} />
          Generate Post
        </Link>
      </div>

      <div className="stats-grid">
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="stat-card card">
            <div className="stat-icon" style={{ color, background: `${color}15` }}>
              <Icon size={22} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{value.toLocaleString()}</span>
              <span className="stat-label">{label}</span>
            </div>
          </div>
        ))}
      </div>

      {stats?.top_posts?.length > 0 && (
        <div className="dashboard-section">
          <h2 className="section-title">
            <TrendingUp size={20} />
            Top Performing Posts
          </h2>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Views</th>
                  <th>Likes</th>
                </tr>
              </thead>
              <tbody>
                {stats.top_posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <Link to={`/admin/posts/${post.id}/edit`} className="post-link">
                        {post.title}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge badge-${post.status}`}>
                        {post.status}
                      </span>
                    </td>
                    <td>{post.view_count.toLocaleString()}</td>
                    <td>{post.like_count.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
