'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';

interface AuthUser {
  id: number;
  username: string;
}

export default function UserBar() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('not logged in');
      })
      .then((data) => {
        if (data.success) {
          setUser(data.user);
        }
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.refresh();
  };

  if (loading) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="w-20 h-8 bg-white/50 rounded-full animate-pulse" />
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      {user ? (
        <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700">{user.username}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-rose-500 transition-colors"
            title="退出登录"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md text-sm font-medium text-gray-700 hover:bg-white transition-all"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="bg-gradient-to-r from-pink-400 to-rose-500 rounded-full px-4 py-2 shadow-md text-sm font-medium text-white hover:shadow-lg transition-all"
          >
            注册
          </Link>
        </div>
      )}
    </div>
  );
}
