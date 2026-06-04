'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import AddRecordModal from '@/components/AddRecordModal';
import { useAuth } from '@/context/AuthContext';
import { mockUser } from '@/lib/mock-data';
import { getReadingHistory, deleteReadingRecord, ReadingRecord } from '@/lib/reading-history';
import { getAdminCatalog, AdminWebtoon } from '@/lib/admin-webtoons';
import { getFavoriteIds, toggleFavorite } from '@/lib/favorite';

const STATUS_COLOR: Record<AdminWebtoon['status'], string> = {
  '연재중': 'bg-green-500/80',
  '완결': 'bg-blue-500/80',
  '휴재': 'bg-orange-500/80',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [readingHistory, setReadingHistory] = useState<ReadingRecord[]>([]);
  const [catalog, setCatalog] = useState<AdminWebtoon[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('전체');
  const [selectedWebtoon, setSelectedWebtoon] = useState<AdminWebtoon | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const profileUser = user || mockUser;

  useEffect(() => {
    const history = getReadingHistory();
    setReadingHistory(history);
    setCatalog(getAdminCatalog());
    setFavorites(getFavoriteIds());
  }, []);

  const handleToggleFavorite = (e: React.MouseEvent, webtoonId: string) => {
    e.stopPropagation();
    toggleFavorite(webtoonId);
    setFavorites(getFavoriteIds());
  };

  const handleRecordAdded = (record: ReadingRecord) => {
    setReadingHistory(getReadingHistory());
    void record;
  };

  const handleDeleteRecord = (id: string) => {
    deleteReadingRecord(id);
    setReadingHistory(getReadingHistory());
  };

  // 카탈로그에서 사용된 장르 추출
  const availableGenres = useMemo(() => {
    const all = catalog.flatMap((w) => w.genres);
    return ['전체', ...Array.from(new Set(all))];
  }, [catalog]);

  // 장르 + 검색어 필터
  const filteredCatalog = useMemo(() => {
    return catalog.filter((w) => {
      let matchGenre = false;
      if (selectedGenre === '전체') matchGenre = true;
      else if (selectedGenre === '⭐ 즐겨찾기') matchGenre = favorites.includes(w.id);
      else matchGenre = w.genres.includes(selectedGenre);

      const matchSearch =
        !searchQuery ||
        w.title.includes(searchQuery) ||
        w.author.includes(searchQuery) ||
        w.genres.some((g) => g.includes(searchQuery));
      return matchGenre && matchSearch;
    });
  }, [catalog, selectedGenre, searchQuery, favorites]);

  const filteredHistory = searchQuery
    ? readingHistory.filter(
        (r) => r.title.includes(searchQuery) || r.platform.includes(searchQuery)
      )
    : readingHistory;

  const uniqueTitles = new Set(readingHistory.map((r) => r.titleId)).size;
  const totalEpisodes = readingHistory.length;

  // 프로필 선호 장르
  const userTopGenres = profileUser.topGenres || [];

  // 맞춤 추천 로직 (프로필 선호 장르 우선, 없으면 읽기 기록 기반)
  const { topGenre, recommendedWebtoons } = useMemo(() => {
    if (catalog.length === 0) return { topGenre: '', recommendedWebtoons: [] };

    let bestGenre = '';

    // 1순위: 프로필에서 설정한 선호 장르의 첫 번째
    if (userTopGenres.length > 0) {
      bestGenre = userTopGenres[0];
    } else {
      // 2순위: 읽기 기록 기반 가장 많이 읽은 장르
      const genreCounts: Record<string, number> = {};
      readingHistory.forEach((r) => {
        const w = catalog.find((cw) => cw.id === r.titleId);
        if (w && w.genres) {
          w.genres.forEach((g) => {
            genreCounts[g] = (genreCounts[g] || 0) + 1;
          });
        }
      });

      let maxCount = 0;
      Object.entries(genreCounts).forEach(([g, c]) => {
        if (c > maxCount) {
          maxCount = c;
          bestGenre = g;
        }
      });

      // 3순위: 카탈로그의 첫 번째 장르
      if (!bestGenre) {
        bestGenre = catalog[0]?.genres[0] || '판타지';
      }
    }

    const recs = catalog
      .filter((w) => w.genres.includes(bestGenre))
      .sort(() => 0.5 - Math.random())
      .slice(0, 6);

    return { topGenre: bestGenre, recommendedWebtoons: recs };
  }, [catalog, readingHistory, userTopGenres]);

  // 두 번째 추천 섹션 (프로필 선호 장르의 나머지, 없으면 액션/판타지/무협)
  const secondaryGenres = userTopGenres.length > 1 ? userTopGenres.slice(1) : ['액션', '판타지', '무협'];
  const secondaryGenreLabel = userTopGenres.length > 1 ? secondaryGenres.join('·') : '액션·판타지·무협';

  const secondaryRecommendedWebtoons = useMemo(() => {
    return catalog
      .filter((w) => w.genres.some((g) => secondaryGenres.includes(g)))
      .sort(() => 0.5 - Math.random())
      .slice(0, 6);
  }, [catalog, secondaryGenres]);

  // 매달 1일 여부
  const today = new Date();
  const isFirstOfMonth = today.getDate() === 1;
  const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const prevMonthLabel = `${prevMonth.getFullYear()}년 ${prevMonth.getMonth() + 1}월`;

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar />

      <main className="flex-1 mt-24 mb-12 mx-4 sm:mx-8 lg:mx-auto max-w-7xl w-full p-6 sm:p-10 bg-surface/30 backdrop-blur-md border border-border-custom rounded-[2.5rem] shadow-2xl relative z-10">
        
        {/* 🗓 매달 1일 리캡 배너 */}
        {isFirstOfMonth && (
          <div className="mb-8 animate-fade-in-up">
            <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-accent-purple/20 via-accent-blue/15 to-accent-pink/20 border border-accent-purple/30">
              {/* 배경 orb */}
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-accent-purple/10 blur-2xl pointer-events-none" />
              <div className="absolute right-20 bottom-0 w-24 h-24 rounded-full bg-accent-blue/10 blur-xl pointer-events-none" />
              <div className="relative flex items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                    <span className="text-2xl">📅</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-accent-purple uppercase tracking-widest mb-0.5">Monthly Recap</p>
                    <h2 className="text-xl font-extrabold text-text-primary">{prevMonthLabel} 독서 리캡이 도착했어요!</h2>
                    <p className="text-sm text-text-muted mt-0.5">지난 달 웹툰 기록을 한눈에 확인해보세요</p>
                  </div>
                </div>
                <a
                  href="/recap"
                  className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-bold hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] transition-all active:scale-95"
                >
                  리캡 보기
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Welcome */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
                안녕하세요,{' '}
                <span className="gradient-text">{profileUser.nickname || '독자'}</span>님! 👋
              </h1>
              <p className="text-text-muted mt-1 text-sm">오늘도 즐거운 웹툰 시간 되세요</p>
            </div>
            <div className="flex gap-3">
              <Card className="px-4 py-2.5 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-accent-green/15 flex items-center justify-center text-accent-green">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-text-muted">작품 수</p>
                  <p className="text-sm font-bold text-text-primary">{uniqueTitles || profileUser.completedWorks}</p>
                </div>
              </Card>
              <Card className="px-4 py-2.5 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-accent-blue/15 flex items-center justify-center text-accent-blue">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-text-muted">기록된 화</p>
                  <p className="text-sm font-bold text-text-primary">{totalEpisodes || profileUser.totalEpisodesRead}</p>
                </div>
              </Card>
              <Card className="px-4 py-2.5 flex items-center gap-2 hidden sm:flex">
                <div className="w-8 h-8 rounded-lg bg-accent-purple/15 flex items-center justify-center text-accent-purple">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-text-muted">카탈로그</p>
                  <p className="text-sm font-bold text-text-primary">{catalog.length}</p>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Search + Add */}
        <div className="mb-8 animate-fade-in-up flex gap-3 items-start" style={{ animationDelay: '0.1s' }}>
          <div className="flex-1">
            <Input
              placeholder="웹툰 제목, 작가, 장르로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              }
            />
          </div>
          <Button variant="primary" size="md" onClick={() => setShowAddModal(true)} className="flex-shrink-0 whitespace-nowrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            기록 추가
          </Button>
        </div>

        {/* ── 웹툰 카탈로그 (장르별) ── */}
        {catalog.length > 0 && (
          <section className="mb-12 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-accent-pink to-accent-purple" />
                웹툰 카탈로그
                <span className="ml-1 px-2 py-0.5 text-xs font-bold rounded-full bg-accent-purple/20 text-accent-purple">
                  {filteredCatalog.length}
                </span>
              </h2>
            </div>

            {/* 장르 필터 탭 */}
            <div className="flex gap-2 flex-wrap mb-6">
              <button
                onClick={() => setSelectedGenre('⭐ 즐겨찾기')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-sm rounded-full border transition-all duration-200 cursor-pointer font-bold
                  ${selectedGenre === '⭐ 즐겨찾기'
                    ? 'bg-accent-pink/20 text-accent-pink border-accent-pink/50 shadow-[0_0_15px_rgba(236,72,153,0.3)]'
                    : 'bg-surface border-border-custom text-text-muted hover:border-accent-pink/40 hover:text-accent-pink'
                  }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={selectedGenre === '⭐ 즐겨찾기' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                즐겨찾기
              </button>
              {availableGenres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-3.5 py-1.5 text-sm rounded-full border transition-all duration-200 cursor-pointer font-medium
                    ${selectedGenre === genre
                      ? 'bg-gradient-to-r from-accent-purple to-accent-blue text-white border-transparent shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                      : 'bg-surface border-border-custom text-text-muted hover:border-accent-purple/40 hover:text-text-primary'
                    }`}
                >
                  {genre}
                </button>
              ))}
            </div>

            {/* 웹툰 카드 그리드 */}
            {filteredCatalog.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 stagger-children">
                {filteredCatalog.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform duration-300"
                    onClick={() => setSelectedWebtoon(w)}
                  >
                    {/* 커버 */}
                    <div className="aspect-[3/4] relative" style={{ background: w.coverGradient }}>
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-white">
                        <div className="w-14 h-14 mb-2 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                          </svg>
                        </div>
                        <span className="text-xs font-bold text-center drop-shadow-lg leading-tight">{w.title}</span>
                        <span className="text-[10px] opacity-75 mt-0.5">{w.author}</span>
                      </div>
                      {/* 호버 장르 오버레이 (위쪽) */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-start">
                        <div className="w-full p-2 pt-2 -translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                          <div className="flex gap-1 flex-wrap justify-center">
                            {w.genres.slice(0, 3).map((g) => (
                              <span key={g} className="px-1.5 py-0.5 text-[10px] rounded-full bg-white/20 backdrop-blur-sm text-white font-medium">
                                {g}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      {/* 연재상황 뱃지 */}
                      <div className="absolute top-2 right-2">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full text-white ${STATUS_COLOR[w.status]}`}>
                          {w.status}
                        </span>
                      </div>
                      {/* 플랫폼 */}
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-black/40 text-white backdrop-blur-sm">
                          {w.platform}
                        </span>
                      </div>
                      {/* 즐겨찾기 버튼 */}
                      <button
                        onClick={(e) => handleToggleFavorite(e, w.id)}
                        className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 hover:scale-110 transition-all cursor-pointer z-10"
                      >
                        <svg
                          width="16" height="16" viewBox="0 0 24 24"
                          fill={favorites.includes(w.id) ? '#EC4899' : 'none'}
                          stroke={favorites.includes(w.id) ? '#EC4899' : 'currentColor'}
                          strokeWidth="2"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                    </div>
                    {/* 하단 정보 */}
                    <div className="bg-bg-card border border-t-0 border-border-custom rounded-b-2xl p-2.5">
                      <h3 className="text-xs font-bold text-text-primary truncate">{w.title}</h3>
                      <p className="text-[10px] text-text-muted mt-0.5">{w.totalEpisodes}화</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-text-muted">
                <p className="text-sm">해당 장르의 웹툰이 없습니다</p>
              </div>
            )}
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* ── 좌측: 맞춤 장르 추천 및 특정 장르 추천 ── */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {recommendedWebtoons.length > 0 && (
              <section className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-yellow-400 to-accent-pink" />
                    💖 맞춤 추천: <span className="text-accent-pink">{topGenre}</span> 웹툰
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {recommendedWebtoons.map((w) => (
                    <div
                      key={`rec-${w.id}`}
                      className="rounded-2xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform duration-300 shadow-sm hover:shadow-lg"
                      onClick={() => setSelectedWebtoon(w)}
                    >
                      <div className="aspect-[3/4] relative" style={{ background: w.coverGradient }}>
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-white">
                          <div className="w-14 h-14 mb-2 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                            </svg>
                          </div>
                          <span className="text-xs font-bold text-center drop-shadow-lg leading-tight">{w.title}</span>
                        </div>
                        {/* 연재상황 */}
                        <div className="absolute top-2 right-2">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full text-white ${STATUS_COLOR[w.status]}`}>
                            {w.status}
                          </span>
                        </div>
                        {/* 플랫폼 */}
                        <div className="absolute top-2 left-2">
                          <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-black/40 text-white backdrop-blur-sm">
                            {w.platform}
                          </span>
                        </div>
                        {/* 즐겨찾기 버튼 */}
                        <button
                          onClick={(e) => handleToggleFavorite(e, w.id)}
                          className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 hover:scale-110 transition-all cursor-pointer z-10"
                        >
                          <svg
                            width="16" height="16" viewBox="0 0 24 24"
                            fill={favorites.includes(w.id) ? '#EC4899' : 'none'}
                            stroke={favorites.includes(w.id) ? '#EC4899' : 'currentColor'}
                            strokeWidth="2"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>
                      {/* 하단 정보 */}
                      <div className="bg-bg-card border border-t-0 border-border-custom rounded-b-2xl p-2.5">
                        <h3 className="text-xs font-bold text-text-primary truncate">{w.title}</h3>
                        <p className="text-[10px] text-text-muted mt-0.5 truncate">{w.author}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 선호 장르 기반 추천작 */}
            {secondaryRecommendedWebtoons.length > 0 && (
              <section className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-accent-blue to-accent-green" />
                    🔥 추천! <span className="text-accent-blue">{secondaryGenreLabel}</span>
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {secondaryRecommendedWebtoons.map((w) => (
                    <div
                      key={`afm-${w.id}`}
                      className="rounded-2xl overflow-hidden cursor-pointer group hover:scale-[1.02] transition-transform duration-300 shadow-sm hover:shadow-lg"
                      onClick={() => setSelectedWebtoon(w)}
                    >
                      <div className="aspect-[3/4] relative" style={{ background: w.coverGradient }}>
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-white">
                          <div className="w-14 h-14 mb-2 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                            </svg>
                          </div>
                          <span className="text-xs font-bold text-center drop-shadow-lg leading-tight">{w.title}</span>
                        </div>
                        {/* 연재상황 */}
                        <div className="absolute top-2 right-2">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full text-white ${STATUS_COLOR[w.status]}`}>
                            {w.status}
                          </span>
                        </div>
                        {/* 플랫폼 */}
                        <div className="absolute top-2 left-2">
                          <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-black/40 text-white backdrop-blur-sm">
                            {w.platform}
                          </span>
                        </div>
                        {/* 즐겨찾기 버튼 */}
                        <button
                          onClick={(e) => handleToggleFavorite(e, w.id)}
                          className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 hover:scale-110 transition-all cursor-pointer z-10"
                        >
                          <svg
                            width="16" height="16" viewBox="0 0 24 24"
                            fill={favorites.includes(w.id) ? '#EC4899' : 'none'}
                            stroke={favorites.includes(w.id) ? '#EC4899' : 'currentColor'}
                            strokeWidth="2"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>
                      {/* 하단 정보 */}
                      <div className="bg-bg-card border border-t-0 border-border-custom rounded-b-2xl p-2.5">
                        <h3 className="text-xs font-bold text-text-primary truncate">{w.title}</h3>
                        <p className="text-[10px] text-text-muted mt-0.5 truncate">{w.author}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ── 우측: 최근 읽은 기록 ── */}
          <div className="lg:col-span-1 border-t lg:border-t-0 pt-8 lg:pt-0 lg:border-l border-border-custom/50 lg:pl-8">
            <section className="animate-fade-in-up h-full flex flex-col" style={{ animationDelay: '0.25s' }}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                  <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-accent-purple to-accent-blue" />
                  최근 읽은 기록
                  {readingHistory.length > 0 && (
                    <span className="ml-1 px-2 py-0.5 text-xs font-bold rounded-full bg-accent-purple/20 text-accent-purple">
                      {readingHistory.length}
                    </span>
                  )}
                </h2>
              </div>

              {filteredHistory.length > 0 ? (
                <div className="space-y-3 stagger-children overflow-y-auto pr-2" style={{ maxHeight: '600px' }}>
                  {filteredHistory.slice(0, 10).map((record) => (
                    <div
                      key={record.id}
                      className="group flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-surface border border-border-custom hover:border-accent-purple/30 transition-all duration-300"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#03C75A]/15 flex items-center justify-center flex-shrink-0">
                        <div className="w-6 h-6 rounded bg-[#03C75A] flex items-center justify-center">
                          <span className="text-white font-bold text-xs leading-none">N</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-text-primary truncate">{record.title}</p>
                          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-accent-blue/15 text-accent-blue flex-shrink-0">
                            {record.episodeNo}화
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <p className="text-xs text-text-muted">{record.platform}</p>
                          <span className="text-text-muted/40 text-xs">•</span>
                          <p className="text-xs text-text-muted truncate">
                            {new Date(record.readAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a href={record.url} target="_blank" rel="noopener noreferrer"
                          className="w-7 h-7 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue hover:bg-accent-blue/20 transition-colors" title="웹툰 열기">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                        <button onClick={() => handleDeleteRecord(record.id)}
                          className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer" title="기록 삭제">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="flex-1 flex flex-col items-center justify-center py-14 rounded-2xl border border-dashed border-border-custom cursor-pointer hover:border-accent-purple/40 hover:bg-accent-purple/5 transition-all duration-300 group"
                  onClick={() => setShowAddModal(true)}
                >
                  <div className="w-14 h-14 rounded-2xl bg-accent-purple/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent-purple">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      <line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
                    </svg>
                  </div>
                  <p className="text-text-primary font-semibold mb-1">아직 기록이 없습니다</p>
                  <p className="text-sm text-text-muted mb-4 text-center px-4">
                    네이버 웹툰 URL을 붙여넣어<br />읽기 기록을 시작해보세요
                  </p>
                  <span className="px-4 py-2 rounded-xl bg-accent-purple/15 text-accent-purple text-sm font-semibold group-hover:bg-accent-purple/25 transition-colors">
                    + 기록 추가하기
                  </span>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* 웹툰 상세 모달 */}
      {selectedWebtoon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelectedWebtoon(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <div className="relative w-full max-w-md glass-strong rounded-3xl overflow-hidden animate-scale-in" onClick={(e) => e.stopPropagation()}>
            {/* 커버 헤더 */}
            <div className="h-44 relative" style={{ background: selectedWebtoon.coverGradient }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
              </div>
              <button onClick={() => setSelectedWebtoon(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors cursor-pointer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
              </button>
              <div className="absolute bottom-3 left-3 flex gap-2">
                <span className={`px-2.5 py-1 text-xs font-bold rounded-full text-white ${STATUS_COLOR[selectedWebtoon.status]}`}>
                  {selectedWebtoon.status}
                </span>
                <span className="px-2.5 py-1 text-xs rounded-full bg-black/40 text-white backdrop-blur-sm">{selectedWebtoon.platform}</span>
              </div>
              {/* 모달 내 즐겨찾기 토글 버튼 */}
              <button
                onClick={(e) => handleToggleFavorite(e, selectedWebtoon.id)}
                className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur-sm flex items-center gap-1.5 text-xs font-bold text-white hover:bg-black/60 transition-colors cursor-pointer border border-white/10"
              >
                <svg
                  width="14" height="14" viewBox="0 0 24 24"
                  fill={favorites.includes(selectedWebtoon.id) ? '#EC4899' : 'none'}
                  stroke={favorites.includes(selectedWebtoon.id) ? '#EC4899' : 'currentColor'}
                  strokeWidth="2.5"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {favorites.includes(selectedWebtoon.id) ? '즐겨찾기 됨' : '즐겨찾기'}
              </button>
            </div>
            {/* 내용 */}
            <div className="p-6">
              <h2 className="text-2xl font-bold text-text-primary mb-0.5">{selectedWebtoon.title}</h2>
              <p className="text-sm text-text-muted mb-4">{selectedWebtoon.author}</p>
              {/* 장르 */}
              <div className="flex flex-wrap gap-2 mb-5">
                {selectedWebtoon.genres.map((g) => (
                  <button
                    key={g}
                    onClick={() => { setSelectedWebtoon(null); setSelectedGenre(g); }}
                    className="px-3 py-1 text-xs rounded-full bg-accent-purple/15 text-accent-purple border border-accent-purple/30 hover:bg-accent-purple/25 transition-colors cursor-pointer"
                  >
                    {g}
                  </button>
                ))}
              </div>
              {/* 화수 */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-surface rounded-xl p-3 text-center">
                  <p className="text-xs text-text-muted mb-1">전체 화수</p>
                  <p className="text-2xl font-bold text-accent-purple">{selectedWebtoon.totalEpisodes}</p>
                  <p className="text-xs text-text-muted">화</p>
                </div>
                <div className="bg-surface rounded-xl p-3 text-center">
                  <p className="text-xs text-text-muted mb-1">등록일</p>
                  <p className="text-sm font-bold text-text-primary mt-1">
                    {new Date(selectedWebtoon.addedAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
              <p className="text-xs text-text-muted text-right">
                장르 태그를 클릭하면 해당 장르로 필터됩니다
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 기록 추가 모달 */}
      {showAddModal && (
        <AddRecordModal onClose={() => setShowAddModal(false)} onAdded={handleRecordAdded} />
      )}
    </div>
  );
}
