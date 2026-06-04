'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { User, userWebtoonLists, UserWebtoon } from '@/lib/mock-data';
import {
  isFollowingUser,
  toggleFollowUser,
  getFollowerCount,
  adjustFollowerCount,
} from '@/lib/follow';

type TabKey = 'reading' | 'completed';

function WebtoonCard({ item, type }: { item: UserWebtoon; type: TabKey }) {
  const progress = type === 'reading' && item.currentEpisode && item.totalEpisodes
    ? Math.round((item.currentEpisode / item.totalEpisodes) * 100)
    : null;

  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface border border-border-custom hover:border-accent-purple/30 transition-all duration-300 group">
      {/* 커버 */}
      <div
        className="w-14 h-20 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md"
        style={{ background: item.coverGradient }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      </div>

      {/* 정보 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <p className="font-bold text-text-primary truncate group-hover:text-accent-purple transition-colors">
              {item.title}
            </p>
            <p className="text-xs text-text-muted mt-0.5">{item.author} · {item.platform}</p>
          </div>
          {/* 별점 (완독) */}
          {type === 'completed' && item.rating && (
            <div className="flex items-center gap-1 flex-shrink-0 text-yellow-400">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span className="text-xs font-bold text-text-primary">{item.rating}</span>
            </div>
          )}
        </div>

        {/* 장르 태그 */}
        <div className="flex flex-wrap gap-1 mb-2">
          {item.genres.map((g) => (
            <span key={g} className="px-2 py-0.5 text-[10px] rounded-full bg-accent-purple/10 text-accent-purple border border-accent-purple/20 font-medium">
              {g}
            </span>
          ))}
          <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
            item.status === '연재중' ? 'bg-green-500/15 text-green-400' :
            item.status === '완결' ? 'bg-blue-500/15 text-blue-400' :
            'bg-orange-500/15 text-orange-400'
          }`}>
            {item.status}
          </span>
        </div>

        {/* 진행 바 (읽는 중) */}
        {type === 'reading' && progress !== null && item.currentEpisode && (
          <div>
            <div className="flex justify-between text-[10px] text-text-muted mb-1">
              <span>{item.currentEpisode}화 / {item.totalEpisodes}화</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-bg-primary overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-purple to-accent-blue transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* 완독 표시 */}
        {type === 'completed' && (
          <p className="text-[10px] text-text-muted">전체 {item.totalEpisodes}화 완독</p>
        )}
      </div>
    </div>
  );
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [targetUser, setTargetUser] = useState<User | null>(null);
  const lists = userWebtoonLists[userId] ?? { reading: [], completed: [] };

  const [activeTab, setActiveTab] = useState<TabKey>('reading');
  const [isFollowing, setIsFollowing] = useState(false);
  const [displayFollowers, setDisplayFollowers] = useState(0);

  useEffect(() => {
    // localStorage에서 실제 가입한 유저 데이터 로드
    const usersRaw = localStorage.getItem('webtoon-recap-users');
    const allUsers: User[] = usersRaw ? JSON.parse(usersRaw) : [];
    const found = allUsers.find((u) => u.id === userId) ?? null;
    setTargetUser(found);

    if (!found) return;
    setIsFollowing(isFollowingUser(userId));
    setDisplayFollowers(getFollowerCount(userId, found.followers));
  }, [userId]);

  // 팔로우하지 않았거나 비공개면 접근 불가
  if (!targetUser) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <p className="text-text-muted">사용자를 찾을 수 없습니다.</p>
      </div>
    );
  }

  if (!isFollowing || targetUser.privacyProfile === false) {
    return (
      <div className="min-h-screen bg-bg-primary">
        <Navbar />
        <main className="pt-28 pb-16 px-4 max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 rounded-3xl bg-surface border border-border-custom flex items-center justify-center mx-auto mb-6">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-muted">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">접근할 수 없습니다</h2>
          <p className="text-text-muted text-sm mb-6">
            {targetUser.privacyProfile === false
              ? '비공개 프로필입니다.'
              : '먼저 이 유저를 팔로우해야 웹툰 목록을 볼 수 있습니다.'}
          </p>
          <button
            onClick={() => router.push('/discover')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-bold cursor-pointer"
          >
            유저 탐색으로 돌아가기
          </button>
        </main>
      </div>
    );
  }

  const handleFollowToggle = () => {
    const nowFollowing = toggleFollowUser(userId);
    const delta = nowFollowing ? 1 : -1;
    adjustFollowerCount(userId, targetUser.followers, delta);
    setIsFollowing(nowFollowing);
    setDisplayFollowers((prev) => Math.max(0, prev + delta));
    if (!nowFollowing) {
      // 언팔 시 접근 불가 처리를 위해 목록 페이지로 이동
      router.push('/discover');
    }
  };

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: 'reading', label: '읽는 중', count: lists.reading.length },
    { key: 'completed', label: '완독', count: lists.completed.length },
  ];

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        {/* 뒤로 가기 */}
        <button
          onClick={() => router.push('/discover')}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors mb-6 cursor-pointer group"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:-translate-x-0.5 transition-transform">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          유저 탐색으로 돌아가기
        </button>

        {/* 유저 프로필 헤더 */}
        <div className="rounded-3xl bg-bg-card border border-border-custom overflow-hidden mb-6 animate-fade-in-up">
          {/* 배너 */}
          <div className="h-28 bg-gradient-to-br from-accent-purple/25 via-accent-blue/15 to-accent-pink/25 relative">
            <div className="orb orb-purple w-24 h-24 top-0 right-8 opacity-20" />
            <div className="orb orb-blue w-20 h-20 bottom-0 left-12 opacity-15" />
          </div>

          <div className="px-6 pb-5">
            <div className="flex items-end justify-between -mt-10 mb-4">
              {/* 아바타 */}
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-3xl font-bold text-white border-4 border-bg-card shadow-[0_0_20px_rgba(139,92,246,0.3)] overflow-hidden">
                {targetUser.profileImage ? (
                  <img src={targetUser.profileImage} alt={targetUser.nickname} className="w-full h-full object-cover" />
                ) : (
                  targetUser.nickname.charAt(0)
                )}
              </div>

              {/* 팔로우/언팔로우 버튼 */}
              <button
                onClick={handleFollowToggle}
                className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer ${
                  isFollowing
                    ? 'bg-surface border border-accent-purple/40 text-accent-purple hover:bg-red-500/10 hover:border-red-400/40 hover:text-red-400'
                    : 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                }`}
              >
                {isFollowing ? '팔로잉 ✓' : '+ 팔로우'}
              </button>
            </div>

            <h1 className="text-2xl font-extrabold text-text-primary mb-0.5">{targetUser.nickname}</h1>
            <p className="text-xs text-text-muted mb-3">{targetUser.joinDate} 가입</p>

            {/* 통계 */}
            <div className="flex items-center gap-5 text-sm mb-3">
              <span className="text-text-secondary">
                <span className="font-bold text-text-primary">{displayFollowers.toLocaleString()}</span> 팔로워
              </span>
              <span className="text-text-secondary">
                <span className="font-bold text-text-primary">{targetUser.following.toLocaleString()}</span> 팔로잉
              </span>
            </div>

            {/* 통계 뱃지 행 */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-surface rounded-xl p-2.5 text-center">
                <p className="text-base font-bold text-accent-green">{targetUser.completedWorks}</p>
                <p className="text-[10px] text-text-muted">완독</p>
              </div>
              <div className="bg-surface rounded-xl p-2.5 text-center">
                <p className="text-base font-bold text-accent-blue">{targetUser.readingWorks}</p>
                <p className="text-[10px] text-text-muted">읽는 중</p>
              </div>
              <div className="bg-surface rounded-xl p-2.5 text-center">
                <p className="text-base font-bold text-accent-purple">{targetUser.totalEpisodesRead.toLocaleString()}</p>
                <p className="text-[10px] text-text-muted">화 읽음</p>
              </div>
            </div>

            {/* 장르 태그 */}
            {targetUser.topGenres.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {targetUser.topGenres.map((g) => (
                  <span key={g} className="px-2.5 py-1 text-xs rounded-full bg-accent-purple/10 text-accent-purple border border-accent-purple/20 font-medium">
                    {g}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 탭 */}
        <div className="flex gap-1 p-1 bg-bg-card rounded-2xl border border-border-custom mb-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface/50'
              }`}
            >
              {tab.key === 'reading' ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              )}
              {tab.label}
              <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-surface text-text-muted'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* 웹툰 목록 */}
        <div className="space-y-3 animate-fade-in-up stagger-children" style={{ animationDelay: '0.15s' }}>
          {activeTab === 'reading' && (
            lists.reading.length > 0
              ? lists.reading.map((item) => <WebtoonCard key={item.id} item={item} type="reading" />)
              : <div className="text-center py-14 text-text-muted text-sm">현재 읽고 있는 웹툰이 없습니다.</div>
          )}
          {activeTab === 'completed' && (
            lists.completed.length > 0
              ? lists.completed.map((item) => <WebtoonCard key={item.id} item={item} type="completed" />)
              : <div className="text-center py-14 text-text-muted text-sm">완독한 웹툰이 없습니다.</div>
          )}
        </div>
      </main>
    </div>
  );
}
