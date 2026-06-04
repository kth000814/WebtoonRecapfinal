'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { User } from '@/lib/mock-data';
import {
  isFollowingUser,
  toggleFollowUser,
  getFollowerCount,
  adjustFollowerCount,
  getFollowedUserIds,
} from '@/lib/follow';

// ──────────────────────────────────────────────────────────
// 로컬 스토리지에서 팔로우 상태를 로드한 뒤 컴포넌트 상태로 관리
// ──────────────────────────────────────────────────────────

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  // userId → 현재 표시할 팔로워 수 오버라이드
  const [followerOverrides, setFollowerOverrides] = useState<Record<string, number>>({});
  // 실제 가입한 유저 목록 (localStorage에서 로드)
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);

  useEffect(() => {
    // 실제 회원가입한 유저 데이터를 localStorage에서 가져오기
    const currentUserRaw = localStorage.getItem('webtoon-recap-current-user');
    const currentUser: User | null = currentUserRaw ? JSON.parse(currentUserRaw) : null;

    const usersRaw = localStorage.getItem('webtoon-recap-users');
    const allUsers: User[] = usersRaw ? JSON.parse(usersRaw) : [];

    // 현재 로그인한 유저는 제외
    const otherUsers = allUsers.filter((u) => u.id !== currentUser?.id);
    setRegisteredUsers(otherUsers);

    const ids = getFollowedUserIds();
    setFollowingIds(ids);
    // 저장된 팔로워 수 오버라이드 초기화
    const overrides: Record<string, number> = {};
    otherUsers.forEach((u) => {
      overrides[u.id] = getFollowerCount(u.id, u.followers);
    });
    setFollowerOverrides(overrides);
  }, []);

  const handleFollowToggle = (targetUser: User) => {
    if (targetUser.privacyProfile === false) return; // 비공개 유저 팔로우 불가
    const nowFollowing = toggleFollowUser(targetUser.id);
    const delta = nowFollowing ? 1 : -1;
    adjustFollowerCount(targetUser.id, targetUser.followers, delta);
    setFollowingIds(getFollowedUserIds());
    setFollowerOverrides((prev) => ({
      ...prev,
      [targetUser.id]: Math.max(0, (prev[targetUser.id] ?? targetUser.followers) + delta),
    }));
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // 닉네임이 설정된 유저만 표시 (가입 완료 유저)
    const validUsers = registeredUsers.filter((u) => u.nickname && u.nickname.trim() !== '');
    if (!q) return validUsers;
    return validUsers.filter(
      (u) =>
        u.nickname.toLowerCase().includes(q) ||
        u.topGenres.some((g) => g.toLowerCase().includes(q))
    );
  }, [searchQuery, registeredUsers]);

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {/* 헤더 */}
        <div className="mb-10 animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary mb-2">
            유저 탐색
            <span className="ml-3 text-base font-semibold px-3 py-1 rounded-full bg-accent-purple/15 text-accent-purple">
              Beta
            </span>
          </h1>
          <p className="text-text-muted text-sm">
            공개 프로필을 설정한 웹툰 독자들을 탐색하고 팔로우하세요.
          </p>
        </div>

        {/* 검색 바 */}
        <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <div className="relative">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-text-muted">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="닉네임 또는 장르로 검색..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-surface border border-border-custom focus:border-accent-purple/60 focus:outline-none text-text-primary placeholder:text-text-muted transition-colors duration-200"
            />
          </div>
        </div>

        {/* 유저 카드 그리드 */}
        {filteredUsers.length === 0 ? (
          <div className="text-center py-20 text-text-muted">
            <p className="text-lg font-medium">검색 결과가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 stagger-children">
            {filteredUsers.map((u) => {
              const isPublic = u.privacyProfile !== false;
              const isFollowing = followingIds.includes(u.id);
              const displayFollowers = followerOverrides[u.id] ?? u.followers;

              return (
                <div
                  key={u.id}
                  className={`relative rounded-3xl border overflow-hidden transition-all duration-300 ${
                    isPublic
                      ? 'border-border-custom hover:border-accent-purple/40 hover:shadow-[0_0_30px_rgba(139,92,246,0.1)] bg-bg-card'
                      : 'border-border-custom/50 bg-bg-card/70 opacity-80'
                  }`}
                >
                  {/* 비공개 오버레이 잠금 표시 */}
                  {!isPublic && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/80 backdrop-blur-sm border border-border-custom text-text-muted text-xs font-medium">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      비공개
                    </div>
                  )}

                  <div className="p-6">
                    {/* 상단: 아바타 + 닉네임 + 팔로우 */}
                    <div className="flex items-center gap-4 mb-5">
                      {/* 아바타 — 팔로우 중이면 클릭해서 상세 이동 */}
                      {isFollowing ? (
                        <Link
                          href={`/discover/${u.id}`}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white flex-shrink-0 overflow-hidden ${
                            isPublic
                              ? 'bg-gradient-to-br from-accent-purple to-accent-blue shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                              : 'bg-gradient-to-br from-surface to-border-custom grayscale'
                          }`}
                        >
                          {u.profileImage ? (
                            <img src={u.profileImage} alt={u.nickname} className="w-full h-full object-cover rounded-2xl" />
                          ) : (
                            u.nickname.charAt(0)
                          )}
                        </Link>
                      ) : (
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white flex-shrink-0 ${
                            isPublic
                              ? 'bg-gradient-to-br from-accent-purple to-accent-blue shadow-[0_0_16px_rgba(139,92,246,0.3)]'
                              : 'bg-gradient-to-br from-surface to-border-custom grayscale'
                          }`}
                        >
                          {u.profileImage ? (
                            <img src={u.profileImage} alt={u.nickname} className="w-full h-full object-cover rounded-2xl" />
                          ) : (
                            u.nickname.charAt(0)
                          )}
                        </div>
                      )}

                      {/* 닉네임 + 가입일 */}
                      <div className="flex-1 min-w-0">
                        {isFollowing ? (
                          <Link href={`/discover/${u.id}`} className="font-bold text-text-primary text-lg truncate hover:text-accent-purple transition-colors block">
                            {u.nickname}
                          </Link>
                        ) : (
                          <p className="font-bold text-text-primary text-lg truncate">{u.nickname}</p>
                        )}
                        <p className="text-xs text-text-muted mt-0.5">{u.joinDate} 가입</p>
                      </div>

                      {/* 팔로우 버튼 */}
                      <button
                        disabled={!isPublic}
                        onClick={() => handleFollowToggle(u)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 flex-shrink-0 ${
                          !isPublic
                            ? 'bg-surface text-text-muted cursor-not-allowed border border-border-custom'
                            : isFollowing
                            ? 'bg-surface border border-accent-purple/40 text-accent-purple hover:bg-red-500/10 hover:border-red-400/40 hover:text-red-400 cursor-pointer'
                            : 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-[0_0_16px_rgba(139,92,246,0.3)] hover:shadow-[0_0_24px_rgba(139,92,246,0.5)] cursor-pointer'
                        }`}
                      >
                        {!isPublic ? '비공개' : isFollowing ? '팔로잉 ✓' : '+ 팔로우'}
                      </button>
                    </div>

                    {/* 팔로워/팔로잉 카운트 */}
                    <div className="flex items-center gap-5 mb-5 text-sm">
                      <span className="text-text-secondary">
                        <span className="font-bold text-text-primary">{displayFollowers.toLocaleString()}</span> 팔로워
                      </span>
                      <span className="text-text-secondary">
                        <span className="font-bold text-text-primary">{u.following.toLocaleString()}</span> 팔로잉
                      </span>
                    </div>

                    {/* 웹툰 통계 영역 — 비공개면 블러 처리 */}
                    <div className={`space-y-3 transition-all duration-300 ${!isPublic ? 'select-none' : ''}`}>
                      <div className={`${!isPublic ? 'blur-sm pointer-events-none' : ''}`}>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-surface rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-accent-green">{isPublic ? u.completedWorks : '?'}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">완독</p>
                          </div>
                          <div className="bg-surface rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-accent-blue">{isPublic ? u.readingWorks : '?'}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">읽는 중</p>
                          </div>
                          <div className="bg-surface rounded-xl p-3 text-center">
                            <p className="text-lg font-bold text-accent-purple">{isPublic ? u.totalEpisodesRead.toLocaleString() : '?'}</p>
                            <p className="text-[10px] text-text-muted mt-0.5">화 읽음</p>
                          </div>
                        </div>
                      </div>

                      {/* 선호 장르 태그 */}
                      {isPublic && u.topGenres.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {u.topGenres.map((g) => (
                            <span
                              key={g}
                              className="px-2.5 py-1 text-xs rounded-full bg-accent-purple/10 text-accent-purple border border-accent-purple/20 font-medium"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      )}

                      {!isPublic && (
                        <div className="flex items-center gap-2 text-text-muted text-xs pt-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                          비공개 프로필입니다. 팔로우할 수 없습니다.
                        </div>
                      )}

                      {/* 팔로우 중인 공개 유저 → 웹툰 목록 보기 버튼 */}
                      {isPublic && isFollowing && (
                        <Link
                          href={`/discover/${u.id}`}
                          className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold bg-accent-purple/10 text-accent-purple border border-accent-purple/20 hover:bg-accent-purple/20 hover:border-accent-purple/40 transition-all duration-200"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          </svg>
                          웹툰 목록 보기
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
