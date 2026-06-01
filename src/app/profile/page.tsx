'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Badge, { getGenreVariant } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { mockUser, mockViewRecords, mockLikeRecords, mockCommentRecords } from '@/lib/mock-data';
import { isAdminAuthenticated } from '@/lib/admin-webtoons';

type TabKey = 'view' | 'like' | 'comment';

export default function ProfilePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('view');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(isAdminAuthenticated());
  }, []);

  const profileUser = user || mockUser;

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: 'view',
      label: '시청 기록',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
    {
      key: 'like',
      label: '좋아요 기록',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
    },
    {
      key: 'comment',
      label: '댓글 기록',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Profile Header */}
        <div className="relative mb-8 animate-fade-in-up">
          {/* Banner */}
          <div className="h-40 sm:h-52 rounded-3xl bg-gradient-to-br from-accent-purple/30 via-accent-blue/20 to-accent-pink/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djJINHYtMmgzMnptMC0zMFYySDR2MmgzMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />
            <div className="orb orb-purple w-40 h-40 top-0 right-10 opacity-20" />
            <div className="orb orb-blue w-32 h-32 bottom-0 left-20 opacity-20" />
          </div>

          {/* Profile card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 -mt-16 sm:-mt-12 px-4 sm:px-8">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-4xl sm:text-5xl font-bold text-white border-4 border-bg-primary shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300 group-hover:shadow-[0_0_50px_rgba(139,92,246,0.5)]">
                {profileUser.nickname?.charAt(0) || '?'}
              </div>
              <button className="absolute bottom-1 right-1 w-8 h-8 rounded-lg bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-accent-purple hover:border-accent-purple/50 transition-all cursor-pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>
            </div>

            {/* Name and stats */}
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
                  {profileUser.nickname || '닉네임 없음'}
                </h1>
                <button className="p-1.5 rounded-lg text-text-muted hover:text-accent-purple hover:bg-surface transition-all cursor-pointer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <button className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer">
                  <span className="font-semibold text-text-primary">{profileUser.followers}</span> 팔로워
                </button>
                <button className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer">
                  <span className="font-semibold text-text-primary">{profileUser.following}</span> 팔로잉
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Stats */}
          <div className="space-y-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            {/* Stats cards */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wider">웹툰 통계</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-accent-green/15 flex items-center justify-center text-accent-green">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                    <span className="text-sm text-text-secondary">다 읽은 작품</span>
                  </div>
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-green transition-colors">{profileUser.completedWorks}</span>
                </div>

                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-accent-blue/15 flex items-center justify-center text-accent-blue">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                    </div>
                    <span className="text-sm text-text-secondary">읽고있는 작품</span>
                  </div>
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-blue transition-colors">{profileUser.readingWorks}</span>
                </div>

                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-accent-purple/15 flex items-center justify-center text-accent-purple">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                    </div>
                    <span className="text-sm text-text-secondary">읽은 화차 수</span>
                  </div>
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-purple transition-colors">{profileUser.totalEpisodesRead.toLocaleString()}</span>
                </div>
              </div>
            </Card>

            {/* Top genres */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wider">선호하는 장르</h3>
              <div className="flex flex-wrap gap-2">
                {(profileUser.topGenres.length > 0 ? profileUser.topGenres : mockUser.topGenres).map((genre) => (
                  <Badge key={genre} variant={getGenreVariant(genre)} size="md">
                    {genre}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* 관리자 도구 — admin 로그인 시에만 표시 */}
            {isAdmin && (
              <Card className="p-5 border-accent-purple/30">
                <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-purple animate-pulse" />
                  관리자 도구
                </h3>
                <div className="space-y-2.5">
                  <a
                    href="/admin"
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-accent-purple/10 to-accent-blue/10 border border-accent-purple/20 hover:border-accent-purple/50 hover:from-accent-purple/20 hover:to-accent-blue/20 transition-all duration-300 group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center flex-shrink-0 group-hover:bg-accent-purple/30 transition-colors">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-purple">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                        <line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-text-primary">카탈로그 관리</p>
                      <p className="text-xs text-text-muted">웹툰 추가·수정·삭제</p>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted group-hover:text-accent-purple transition-colors flex-shrink-0">
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </a>
                  <div className="px-4 py-2 rounded-xl bg-surface border border-border-custom">
                    <p className="text-xs text-text-muted">로그인 계정</p>
                    <p className="text-sm font-medium text-accent-purple mt-0.5">kth@gmail.com</p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column - Activity Tabs */}
          <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Tab buttons */}
            <div className="flex gap-1 p-1 bg-bg-card rounded-2xl border border-border-custom mb-5">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                      : 'text-text-muted hover:text-text-secondary hover:bg-surface/50'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="space-y-3 stagger-children">
              {activeTab === 'view' && mockViewRecords.map((record) => (
                <Card key={record.id} hover className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 flex items-center justify-center flex-shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{record.webtoonTitle}</p>
                    <p className="text-xs text-text-muted">{record.episodeNumber}화 · {record.platform}</p>
                  </div>
                  <span className="text-xs text-text-muted flex-shrink-0">{record.readDate}</span>
                </Card>
              ))}

              {activeTab === 'like' && mockLikeRecords.map((record) => (
                <Card key={record.id} hover className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-pink/20 to-accent-purple/20 flex items-center justify-center flex-shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--accent-pink)" stroke="var(--accent-pink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{record.webtoonTitle}</p>
                    <p className="text-xs text-text-muted">좋아요</p>
                  </div>
                  <span className="text-xs text-text-muted flex-shrink-0">{record.likedDate}</span>
                </Card>
              ))}

              {activeTab === 'comment' && mockCommentRecords.map((record) => (
                <Card key={record.id} hover className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-cyan/20 to-accent-blue/20 flex items-center justify-center flex-shrink-0">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">{record.webtoonTitle}</p>
                    </div>
                    <span className="text-xs text-text-muted flex-shrink-0">{record.commentDate}</span>
                  </div>
                  <p className="text-sm text-text-secondary ml-11 mb-2">{record.comment}</p>
                  <div className="flex items-center gap-4 ml-11">
                    <span className="text-xs text-text-muted flex items-center gap-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" /><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                      {record.likes}
                    </span>
                    <span className="text-xs text-text-muted flex items-center gap-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" /><path d="M17 2h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3" /></svg>
                      {record.dislikes}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
