'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const navItems = [
  { href: '/', icon: 'dashboard', label: 'Dashboard' },
  { href: '/create-paper', icon: 'description', label: 'Create Paper' },
  { href: '/omr-evaluation', icon: 'qr_code_scanner', label: 'OMR Evaluation' },
  { href: '/results', icon: 'analytics', label: 'Results' },
  { href: '/resource-library', icon: 'folder_open', label: 'Resource Library' },
  { href: '/settings', icon: 'settings', label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AU';

  return (
    <aside className="sidebar animate-slide-in">
      <div className="sidebar-brand">
        <h2>EduAssess AI</h2>
        <p>Institution Portal</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? 'active' : ''}`}
          >
            <span className="material-icons">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{initials}</div>
          <div className="user-info" style={{ flex: 1, minWidth: 0 }}>
            <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </p>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
              {user?.role || 'Admin'}
            </span>
          </div>
          <button
            id="logout-btn"
            onClick={logout}
            title="Sign out"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-on-surface-variant)',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              transition: 'all var(--transition)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-error-container)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-error)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'none';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-on-surface-variant)';
            }}
          >
            <span className="material-icons" style={{ fontSize: '20px' }}>logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
