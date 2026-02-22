import { Link, Outlet } from 'react-router-dom';
import { PenTool } from 'lucide-react';
import './PublicLayout.css';

export default function PublicLayout() {
  return (
    <div className="public-layout">
      <header className="public-header">
        <div className="container public-header-inner">
          <Link to="/" className="public-logo">
            <PenTool size={22} />
            <span>BlogForge</span>
          </Link>
          <nav className="public-nav">
            <Link to="/" className="public-nav-link">Blog</Link>
            <Link to="/admin/login" className="btn btn-sm btn-primary">
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} BlogForge. Powered by AI.</p>
        </div>
      </footer>
    </div>
  );
}
