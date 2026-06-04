'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Badge, { getGenreVariant } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { mockUser, mockOtherUsers, mockLikeRecords } from '@/lib/mock-data';
import { isAdminAuthenticated, getAdminCatalog, AdminWebtoon } from '@/lib/admin-webtoons';
import { getFollowingCount, getFollowedUserIds } from '@/lib/follow';
import { getReadingHistory, ReadingRecord } from '@/lib/reading-history';
import { Review, getReviews, upsertReview, deleteReview } from '@/lib/reviews';

type TabKey = 'view' | 'like' | 'comment';

export default function ProfilePage() {
  const { user, setNickname, setProfileImage, setPrivacyProfile, setTopGenres } = useAuth();
  const [followingCount, setFollowingCount] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('view');
  const [catalog, setCatalog] = useState<AdminWebtoon[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState('');
  const [viewRecords, setViewRecords] = useState<ReadingRecord[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  // 감상평 작성 모달
  const [reviewModal, setReviewModal] = useState<{ titleId: string; title: string } | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  // 팔로워/팔로잉 모달 상태
  const [followModal, setFollowModal] = useState<'followers' | 'following' | null>(null);
  const [followingUserIds, setFollowingUserIds] = useState<string[]>([]);
  const [isEditingGenres, setIsEditingGenres] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const AVAILABLE_GENRES = ['로맨스', '판타지', '액션', '일상', '스릴러', '개그', '무협', '스포츠', '드라마', '순정', '아포칼립스', '디스토피아', '서양', '게임'];

  const handleSaveGenres = () => {
    if (!user) {
      alert("장르를 설정하려면 먼저 로그인해주세요.");
      setIsEditingGenres(false);
      return;
    }
    setTopGenres(selectedGenres);
    setIsEditingGenres(false);
  };

  useEffect(() => {
    setFollowingCount(getFollowingCount());
    setIsAdmin(isAdminAuthenticated());
    setFollowingUserIds(getFollowedUserIds());
    const records = getReadingHistory();
    records.sort((a, b) => new Date(b.readAt).getTime() - new Date(a.readAt).getTime());
    setViewRecords(records);
    setCatalog(getAdminCatalog());
    setReviews(getReviews());
  }, []);

  const profileUser = user || mockUser;

  // ── 읽기 기록 기반 통계 계산 ──
  const computedStats = React.useMemo(() => {
    const totalEpisodesRead = viewRecords.length;

    // 작품별 최고 화수 계산
    const maxEpByTitle: Record<string, number> = {};
    for (const r of viewRecords) {
      if (!maxEpByTitle[r.titleId] || r.episodeNo > maxEpByTitle[r.titleId]) {
        maxEpByTitle[r.titleId] = r.episodeNo;
      }
    }

    let completedWorks = 0;
    let readingWorks = 0;

    for (const [titleId, maxEp] of Object.entries(maxEpByTitle)) {
      // 카탈로그에서 totalEpisodes 조회
      const catalogItem = catalog.find(
        (w) => w.id === titleId || w.title === titleId
      );
      if (catalogItem) {
        if (catalogItem.status === '완결' && maxEp >= catalogItem.totalEpisodes) {
          completedWorks++;
        } else {
          readingWorks++;
        }
      } else {
        // 카탈로그에 없으면 읽는 중으로 처리
        readingWorks++;
      }
    }

    return { completedWorks, readingWorks, totalEpisodesRead };
  }, [viewRecords, catalog]);

  // ── 감상평 핸들러 ──
  const openReviewModal = (titleId: string, title: string) => {
    const existing = reviews.find((r) => r.titleId === titleId);
    setReviewRating(existing?.rating ?? 5);
    setReviewContent(existing?.content ?? '');
    setReviewModal({ titleId, title });
  };

  const handleSaveReview = () => {
    if (!reviewModal) return;
    if (!reviewContent.trim()) return;
    upsertReview({
      titleId: reviewModal.titleId,
      title: reviewModal.title,
      rating: reviewRating,
      content: reviewContent.trim(),
    });
    setReviews(getReviews());
    setReviewModal(null);
  };

  const handleDeleteReview = (titleId: string) => {
    deleteReview(titleId);
    setReviews(getReviews());
  };

  useEffect(() => {

    if (profileUser.nickname) {
      setNicknameInput(profileUser.nickname);
    }
  }, [profileUser.nickname]);

  const handleSaveNickname = () => {
    const trimmed = nicknameInput.trim();
    if (!trimmed) return;
    setNickname(trimmed);
    setIsEditingNickname(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') return;

      // 이미지 압축 및 해상도 조절 (Local Storage 용량 초과 방지)
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 256;
        const MAX_HEIGHT = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
          setProfileImage(compressedDataUrl);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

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
      label: '감상평 기록',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5" />
          <path d="M17.5 2.5a2.121 2.121 0 0 1 3 3L12 14l-4 1 1-4 7.5-7.5z" />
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
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-4xl sm:text-5xl font-bold text-white border-4 border-bg-primary shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300 group-hover:shadow-[0_0_50px_rgba(139,92,246,0.5)] overflow-hidden">
                {profileUser.profileImage ? (
                  <img src={profileUser.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profileUser.nickname?.charAt(0) || '?'
                )}
              </div>
              <label className="absolute bottom-1 right-1 w-8 h-8 rounded-lg bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-accent-purple hover:border-accent-purple/50 transition-all cursor-pointer shadow-md" title="프로필 사진 수정">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </label>
            </div>

            {/* Name and stats */}
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-3 mb-1">
                {isEditingNickname ? (
                  <div className="flex items-center gap-2 max-w-xs sm:max-w-md w-full">
                    <input
                      type="text"
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-surface border border-accent-purple/50 focus:border-accent-purple focus:outline-none text-text-primary text-xl font-bold w-full"
                      placeholder="닉네임 입력..."
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveNickname();
                        if (e.key === 'Escape') {
                          setNicknameInput(profileUser.nickname || '');
                          setIsEditingNickname(false);
                        }
                      }}
                    />
                    <button
                      onClick={handleSaveNickname}
                      className="p-2 rounded-lg bg-accent-purple/10 text-accent-purple hover:bg-accent-purple/20 transition-all cursor-pointer flex-shrink-0"
                      title="저장"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </button>
                    <button
                      onClick={() => {
                        setNicknameInput(profileUser.nickname || '');
                        setIsEditingNickname(false);
                      }}
                      className="p-2 rounded-lg bg-surface border border-border-custom text-text-muted hover:text-text-primary transition-all cursor-pointer flex-shrink-0"
                      title="취소"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <>
                    <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
                      {profileUser.nickname || '닉네임 없음'}
                    </h1>
                    <button
                      onClick={() => setIsEditingNickname(true)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-accent-purple hover:bg-surface transition-all cursor-pointer"
                      title="닉네임 수정"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm">
                <button
                  onClick={() => setFollowModal('followers')}
                  className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-text-primary">{profileUser.followers}</span> 팔로워
                </button>
                <button
                  onClick={() => setFollowModal('following')}
                  className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-text-primary">{followingCount}</span> 팔로잉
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
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-green transition-colors">{computedStats.completedWorks}</span>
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
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-blue transition-colors">{computedStats.readingWorks}</span>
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
                  <span className="text-lg font-bold text-text-primary group-hover:text-accent-purple transition-colors">{computedStats.totalEpisodesRead.toLocaleString()}</span>
                </div>
              </div>
            </Card>

            {/* Top genres */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">선호하는 장르</h3>
                {!isEditingGenres ? (
                  <button 
                    onClick={() => {
                      setSelectedGenres(profileUser.topGenres || []);
                      setIsEditingGenres(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-accent-purple/10 text-accent-purple text-xs font-bold hover:bg-accent-purple/20 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    편집
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsEditingGenres(false)}
                      className="px-3 py-1.5 rounded-lg bg-surface border border-border-custom text-text-muted text-xs font-medium hover:text-text-primary hover:border-text-muted/30 transition-all cursor-pointer"
                    >
                      취소
                    </button>
                    <button 
                      onClick={handleSaveGenres}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-accent-purple to-accent-blue text-white text-xs font-bold hover:shadow-[0_0_10px_rgba(139,92,246,0.3)] transition-all cursor-pointer"
                    >
                      저장
                    </button>
                  </div>
                )}
              </div>
              
              {isEditingGenres ? (
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_GENRES.map((genre) => {
                    const isSelected = selectedGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedGenres(selectedGenres.filter(g => g !== genre));
                          } else {
                            if (selectedGenres.length >= 5) {
                              alert('선호 장르는 최대 5개까지만 선택 가능합니다.');
                              return;
                            }
                            setSelectedGenres([...selectedGenres, genre]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border cursor-pointer ${
                          isSelected 
                            ? 'bg-accent-purple/20 text-accent-purple border-accent-purple/50 shadow-[0_0_10px_rgba(139,92,246,0.2)]' 
                            : 'bg-surface text-text-muted border-border-custom hover:border-accent-purple/30 hover:text-text-secondary'
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                  <p className="text-[10px] text-text-muted mt-2 w-full">최대 5개까지 선택 가능합니다.</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(profileUser.topGenres || []).length > 0 ? (profileUser.topGenres || []).map((genre) => (
                    <Badge key={genre} variant={getGenreVariant(genre)} size="md">
                      {genre}
                    </Badge>
                  )) : (
                    <p className="text-xs text-text-muted">아직 선호 장르가 없습니다.</p>
                  )}
                </div>
              )}
            </Card>

            {/* 프로필 공개 설정 */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wider">프로필 공개 설정</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-primary">내 프로필 공개</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {profileUser.privacyProfile !== false ? '다른 사용자가 내 프로필을 볼 수 있습니다.' : '나만 내 프로필을 볼 수 있습니다.'}
                  </p>
                </div>
                <button
                  onClick={() => setPrivacyProfile(!(profileUser.privacyProfile !== false))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 cursor-pointer focus:outline-none ${
                    profileUser.privacyProfile !== false
                      ? 'bg-gradient-to-r from-accent-purple to-accent-blue shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                      : 'bg-surface border border-border-custom'
                  }`}
                  title="프로필 공개 여부 전환"
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-300 ${
                      profileUser.privacyProfile !== false ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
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
              {activeTab === 'view' && viewRecords.length === 0 && (
                <div className="text-center py-12 text-text-muted bg-surface rounded-2xl border border-border-custom">
                  <p className="text-sm">시청 기록이 없습니다.</p>
                </div>
              )}
              {activeTab === 'view' && viewRecords.map((record) => {
                const existingReview = reviews.find((r) => r.titleId === record.titleId);
                return (
                  <Card key={record.id} hover className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 flex items-center justify-center flex-shrink-0">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">{record.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-text-muted">{record.episodeNo}화 · {record.platform}</p>
                        {existingReview && (
                          <div className="flex items-center gap-0.5">
                            {[1,2,3,4,5].map((s) => (
                              <svg key={s} width="10" height="10" viewBox="0 0 24 24"
                                fill={s <= existingReview.rating ? '#F59E0B' : 'none'}
                                stroke={s <= existingReview.rating ? '#F59E0B' : 'var(--text-muted)'}
                                strokeWidth="2">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-text-muted">
                        {new Date(record.readAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                      </span>
                      <button
                        onClick={() => openReviewModal(record.titleId, record.title)}
                        className={`px-2.5 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
                          existingReview
                            ? 'bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/20'
                            : 'bg-accent-purple/10 text-accent-purple hover:bg-accent-purple/20'
                        }`}
                      >
                        {existingReview ? '감상평 수정' : '감상평'}
                      </button>
                    </div>
                  </Card>
                );
              })}


              {activeTab === 'like' && mockLikeRecords.length === 0 && (
                <div className="text-center py-12 text-text-muted bg-surface rounded-2xl border border-border-custom">
                  <p className="text-sm">좋아요 기록이 없습니다.</p>
                </div>
              )}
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

              {activeTab === 'comment' && reviews.length === 0 && (
                <div className="text-center py-12 text-text-muted bg-surface rounded-2xl border border-border-custom">
                  <div className="w-14 h-14 rounded-2xl bg-accent-purple/10 flex items-center justify-center mx-auto mb-3">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent-purple">
                      <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5" />
                      <path d="M17.5 2.5a2.121 2.121 0 0 1 3 3L12 14l-4 1 1-4 7.5-7.5z" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-text-primary mb-1">아직 감상평이 없습니다</p>
                  <p className="text-xs text-text-muted">시청 기록 탭에서 작품을 선택해 감상평을 작성해보세요</p>
                </div>
              )}
              {activeTab === 'comment' && reviews.map((review) => (
                <Card key={review.id} hover className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple/20 to-accent-pink/20 flex items-center justify-center flex-shrink-0">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2">
                          <path d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5" />
                          <path d="M17.5 2.5a2.121 2.121 0 0 1 3 3L12 14l-4 1 1-4 7.5-7.5z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">{review.title}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          {[1,2,3,4,5].map((s) => (
                            <svg key={s} width="12" height="12" viewBox="0 0 24 24"
                              fill={s <= review.rating ? '#F59E0B' : 'none'}
                              stroke={s <= review.rating ? '#F59E0B' : 'var(--text-muted)'}
                              strokeWidth="2">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                          ))}
                          <span className="text-xs text-text-muted ml-1">{review.rating}/5</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => openReviewModal(review.titleId, review.title)}
                        className="px-2.5 py-1.5 text-xs rounded-lg bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20 transition-colors cursor-pointer"
                      >수정</button>
                      <button
                        onClick={() => handleDeleteReview(review.titleId)}
                        className="px-2.5 py-1.5 text-xs rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                      >삭제</button>
                    </div>
                  </div>
                  {review.content && (
                    <p className="mt-3 text-sm text-text-secondary leading-relaxed pl-13 ml-[52px] border-l-2 border-accent-purple/20 pl-3">
                      {review.content}
                    </p>
                  )}
                  <p className="text-xs text-text-muted mt-2 text-right">
                    {new Date(review.updatedAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* 감상평 작성/수정 모달 */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setReviewModal(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <div className="relative w-full max-w-md glass-strong rounded-3xl overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="h-1 w-full bg-gradient-to-r from-accent-purple via-accent-blue to-accent-pink" />
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">감상평 작성</h2>
                  <p className="text-sm text-text-muted mt-0.5 truncate max-w-[280px]">{reviewModal.title}</p>
                </div>
                <button onClick={() => setReviewModal(null)} className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted hover:text-text-primary transition-colors cursor-pointer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
                </button>
              </div>

              {/* 별점 */}
              <div className="mb-4">
                <p className="text-xs font-medium text-text-secondary mb-2">별점</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setReviewRating(s)}
                      className="transition-transform hover:scale-110 cursor-pointer"
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24"
                        fill={s <= reviewRating ? '#F59E0B' : 'none'}
                        stroke={s <= reviewRating ? '#F59E0B' : 'var(--text-muted)'}
                        strokeWidth="2">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </button>
                  ))}
                  <span className="text-sm text-text-muted self-center ml-1">{reviewRating}/5</span>
                </div>
              </div>

              {/* 감상평 */}
              <div className="mb-5">
                <p className="text-xs font-medium text-text-secondary mb-2">감상평</p>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="이 웹툰에 대한 감상을 자유롭게 적어보세요..."
                  rows={4}
                  className="w-full bg-surface border border-border-custom rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-purple/60 transition-all resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button onClick={() => setReviewModal(null)}
                  className="flex-1 py-2.5 rounded-xl bg-surface border border-border-custom text-sm text-text-secondary hover:text-text-primary transition-all cursor-pointer">
                  취소
                </button>
                <button
                  onClick={handleSaveReview}
                  disabled={!reviewContent.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  저장
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 팔로워 / 팔로잉 모달 */}
      {followModal && (() => {
        const isFollowingModal = followModal === 'following';
        const modalUsers = isFollowingModal
          ? mockOtherUsers.filter((u) => followingUserIds.includes(u.id))
          : []; // 팔로워는 역방향 추적 미지원 → 빈 목록

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => setFollowModal(null)}
          >
            {/* 백드롭 */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

            {/* 모달 패널 */}
            <div
              className="relative w-full max-w-sm glass-strong rounded-3xl overflow-hidden animate-scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 헤더 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-border-custom">
                <h2 className="text-base font-bold text-text-primary">
                  {isFollowingModal ? `팔로잉 ${followingCount}` : `팔로워 ${profileUser.followers}`}
                </h2>
                <button
                  onClick={() => setFollowModal(null)}
                  className="w-8 h-8 rounded-lg bg-surface/50 flex items-center justify-center text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* 목록 */}
              <div className="max-h-96 overflow-y-auto px-4 py-3 space-y-2">
                {modalUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-14 h-14 rounded-2xl bg-surface flex items-center justify-center mx-auto mb-3">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-muted">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <p className="text-sm text-text-muted font-medium">
                      {isFollowingModal ? '아직 팔로우한 사용자가 없습니다.' : '아직 팔로워가 없습니다.'}
                    </p>
                    {isFollowingModal && (
                      <Link
                        href="/discover"
                        onClick={() => setFollowModal(null)}
                        className="inline-block mt-3 px-4 py-2 rounded-xl bg-accent-purple/10 text-accent-purple text-sm font-semibold hover:bg-accent-purple/20 transition-colors"
                      >
                        유저 탐색하러 가기
                      </Link>
                    )}
                  </div>
                ) : (
                  modalUsers.map((u) => (
                    <Link
                      key={u.id}
                      href={`/discover/${u.id}`}
                      onClick={() => setFollowModal(null)}
                      className="flex items-center gap-3 p-3 rounded-2xl hover:bg-surface/80 transition-all duration-200 group"
                    >
                      {/* 아바타 */}
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-base font-bold text-white flex-shrink-0 overflow-hidden shadow-[0_0_12px_rgba(139,92,246,0.25)]">
                        {u.profileImage ? (
                          <img src={u.profileImage} alt={u.nickname} className="w-full h-full object-cover" />
                        ) : (
                          u.nickname.charAt(0)
                        )}
                      </div>

                      {/* 닉네임 + 장르 */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate group-hover:text-accent-purple transition-colors">
                          {u.nickname}
                        </p>
                        <p className="text-xs text-text-muted truncate">
                          {u.topGenres.slice(0, 2).join(' · ')}
                        </p>
                      </div>

                      {/* 화살표 */}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-text-muted group-hover:text-accent-purple transition-colors flex-shrink-0">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
