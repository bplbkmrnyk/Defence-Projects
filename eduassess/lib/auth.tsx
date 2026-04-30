'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signup: (name: string, email: string, password: string, role: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const PUBLIC_ROUTES = ['/login', '/signup'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Load user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('eduassess_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
    setIsLoading(false);
  }, []);

  // Route protection
  useEffect(() => {
    if (isLoading) return;
    const isPublic = PUBLIC_ROUTES.includes(pathname);
    if (!user && !isPublic) {
      router.replace('/login');
    } else if (user && isPublic) {
      router.replace('/');
    }
  }, [user, pathname, isLoading, router]);

  const login = async (email: string, password: string) => {
    // Check against stored accounts
    const accounts: User[] = JSON.parse(localStorage.getItem('eduassess_accounts') || '[]');
    const passwords: Record<string, string> = JSON.parse(localStorage.getItem('eduassess_passwords') || '{}');

    const found = accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && passwords[a.email] === password
    );

    if (!found) {
      // Allow demo account
      if (email === 'admin@dps.edu' && password === 'Admin@123') {
        const demoUser: User = { id: 'demo-001', name: 'Admin User', email, role: 'Institution Admin' };
        setUser(demoUser);
        localStorage.setItem('eduassess_user', JSON.stringify(demoUser));
        router.push('/');
        return { ok: true };
      }
      return { ok: false, error: 'Invalid email or password.' };
    }

    setUser(found);
    localStorage.setItem('eduassess_user', JSON.stringify(found));
    router.push('/');
    return { ok: true };
  };

  const signup = async (name: string, email: string, password: string, role: string) => {
    const accounts: User[] = JSON.parse(localStorage.getItem('eduassess_accounts') || '[]');
    const passwords: Record<string, string> = JSON.parse(localStorage.getItem('eduassess_passwords') || '{}');

    if (accounts.find((a) => a.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role,
    };

    accounts.push(newUser);
    passwords[email] = password;
    localStorage.setItem('eduassess_accounts', JSON.stringify(accounts));
    localStorage.setItem('eduassess_passwords', JSON.stringify(passwords));

    setUser(newUser);
    localStorage.setItem('eduassess_user', JSON.stringify(newUser));
    router.push('/');
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('eduassess_user');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
