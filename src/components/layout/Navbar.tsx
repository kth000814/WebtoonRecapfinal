'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all duration-300">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <path d="M8 7h8M8 11h6" />
              </svg>
            </div>
            <span className="text-lg font-bold gradient-text">웹툰 리캡</span>
          </Link>

          {/* Center nav links */}
          {isLoggedIn && (
            <div className="flex items-center gap-2">
              <Link href="/dashboard" className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface/10 rounded-md hover:bg-surface/30 transition-all duration-200 border-r border-surface/30 last:border-0">
                홈
              </Link>
              <Link href="/recap" className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface/10 rounded-md hover:bg-surface/30 transition-all duration-200 border-r border-surface/30 last:border-0">
                월간 리캡
              </Link>
              <Link href="/discover" className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface/10 rounded-md hover:bg-surface/30 transition-all duration-200 border-r border-surface/30 last:border-0">
                유저 탐색
              </Link>
              <Link href="/admin" className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface/10 rounded-md hover:bg-surface/30 transition-all duration-200 border-r border-surface/30 last:border-0">
                웹툰 관리
              </Link>
              <Link href="/profile" className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface/10 rounded-md hover:bg-surface/30 transition-all duration-200 border-r border-surface/30 last:border-0">
                프로필
              </Link>
            </div>
          )}

          {/* Right: user info + logout */}
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <Link href="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-sm font-bold text-white">
                    {user?.nickname?.charAt(0) || '?'}
                  </div>
                  <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                    {user?.nickname || '닉네임 없음'}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="px-3 py-1.5 text-sm text-text-muted hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link href="/login" className="px-4 py-2 text-sm bg-gradient-to-r from-accent-purple to-accent-blue text-white rounded-lg hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all">
                로그인
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
