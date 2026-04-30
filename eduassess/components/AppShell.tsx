'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

const PUBLIC_ROUTES = ['/login', '/signup'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  // Show nothing while checking auth state (avoids flash)
  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-surface)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--color-primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span className="material-icons animate-pulse" style={{ color: 'white', fontSize: '24px' }}>school</span>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', fontWeight: 500 }}>Loading EduAssess AI…</p>
        </div>
      </div>
    );
  }

  // Auth pages — no sidebar, full width
  if (isPublic || !user) {
    return <>{children}</>;
  }

  // Authenticated app shell with sidebar
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}
