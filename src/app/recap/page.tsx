'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { getReadingHistory, ReadingRecord } from '@/lib/reading-history';
import { seedExampleReadingHistory } from '@/lib/seed-recap';
import { mockWebtoons } from '@/lib/mock-data';

// 특정 연/월의 기록만 필터
function getMonthRecords(records: ReadingRecord[], year: number, month: number) {
  return records.filter((r) => {
    const d = new Date(r.readAt);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
}

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const MONTH_KR = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

const PLATFORM_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  '네이버웹툰': { bg: 'bg-[#03C75A]/15', text: 'text-[#03C75A]', dot: '#03C75A' },
  '카카오페이지': { bg: 'bg-[#FFCD00]/15', text: 'text-[#FFCD00]', dot: '#FFCD00' },
  '레진코믹스': { bg: 'bg-rose-500/15', text: 'text-rose-400', dot: '#f43f5e' },
  '투믹스': { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: '#60a5fa' },
  '봄툰': { bg: 'bg-pink-500/15', text: 'text-pink-400', dot: '#f472b6' },
};

const GENRE_COLORS = [
  '#8B5CF6', // Purple
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#EC4899', // Pink
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#84CC16', // Lime
];

export default function RecapPage() {
  const [history, setHistory] = useState<ReadingRecord[]>([]);
  const [viewYear, setViewYear] = useState(0);
  const [viewMonth, setViewMonth] = useState(0);

  useEffect(() => {
    seedExampleReadingHistory(); // 예시 데이터 자동 시딩 (최초 1회)
    const all = getReadingHistory();
    setHistory(all);

    const now = new Date();
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth() + 1);
  }, []);

  const monthRecords = useMemo(
    () => getMonthRecords(history, viewYear, viewMonth),
    [history, viewYear, viewMonth]
  );

  // ── 통계 계산 ──────────────────────────────────────────────
  const stats = useMemo(() => {
    if (monthRecords.length === 0) return null;

    const uniqueTitles = new Set(monthRecords.map((r) => r.titleId));

    // 작품별 집계
    const countByTitle: Record<string, { title: string; platform: string; count: number }> = {};
    monthRecords.forEach((r) => {
      if (!countByTitle[r.titleId]) countByTitle[r.titleId] = { title: r.title, platform: r.platform, count: 0 };
      countByTitle[r.titleId].count++;
    });
    const topTitles = Object.values(countByTitle).sort((a, b) => b.count - a.count);

    // 장르별
    const countByGenre: Record<string, number> = {};
    monthRecords.forEach((r) => {
      const webtoon = mockWebtoons.find(w => w.id === r.titleId);
      if (webtoon && webtoon.genres) {
        webtoon.genres.forEach(g => {
          countByGenre[g] = (countByGenre[g] || 0) + 1;
        });
      }
    });

    // 요일별
    const byDow = Array(7).fill(0);
    monthRecords.forEach((r) => { byDow[new Date(r.readAt).getDay()]++; });
    const maxDow = Math.max(...byDow);
    const topDow = byDow.indexOf(maxDow);

    // 날짜별 (히트맵)
    const byDate: Record<string, number> = {};
    monthRecords.forEach((r) => {
      const key = r.readAt.slice(0, 10);
      byDate[key] = (byDate[key] || 0) + 1;
    });

    // 연속 읽기 최장 스트릭
    const dateSet = new Set(Object.keys(byDate));
    let maxStreak = 0, curStreak = 0;
    const lastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let d = 1; d <= lastDay; d++) {
      const key = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (dateSet.has(key)) { curStreak++; maxStreak = Math.max(maxStreak, curStreak); }
      else curStreak = 0;
    }

    // 시간대별 (새벽 0-5 / 오전 6-11 / 오후 12-17 / 저녁 18-23)
    const timeSlots = [0, 0, 0, 0];
    monthRecords.forEach((r) => {
      const h = new Date(r.readAt).getHours();
      if (h < 6) timeSlots[0]++;
      else if (h < 12) timeSlots[1]++;
      else if (h < 18) timeSlots[2]++;
      else timeSlots[3]++;
    });
    const timeLabels = ['새벽 🌙', '오전 ☀️', '오후 🌤️', '저녁 🌆'];
    const maxTimeSlot = Math.max(...timeSlots);
    const topTimeIdx = timeSlots.indexOf(maxTimeSlot);

    return { uniqueTitles: uniqueTitles.size, topTitles, countByGenre, byDow, maxDow, topDow, byDate, maxStreak, timeSlots, timeLabels, topTimeIdx };
  }, [monthRecords, viewYear, viewMonth]);

  // 이전/다음 달 이동
  const movePrev = () => { const d = new Date(viewYear, viewMonth - 2, 1); setViewYear(d.getFullYear()); setViewMonth(d.getMonth() + 1); };
  const moveNext = () => {
    const prev = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
    const target = new Date(viewYear, viewMonth, 1);
    if (target <= prev) { setViewYear(target.getFullYear()); setViewMonth(target.getMonth() + 1); }
  };
  const isPrevMonth = () => { const now = new Date(); return viewYear === now.getFullYear() && viewMonth === now.getMonth(); };

  // 히트맵 날짜 배열
  const calendarDays = useMemo(() => {
    if (!viewYear || !viewMonth) return [];
    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay();
    const lastDate = new Date(viewYear, viewMonth, 0).getDate();
    const days: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= lastDate; d++) days.push(d);
    return days;
  }, [viewYear, viewMonth]);

  const maxDayCount = useMemo(() => stats ? Math.max(1, ...Object.values(stats.byDate)) : 1, [stats]);

  // 플랫폼 도넛 차트 (SVG)
  const DonutChart = ({ data }: { data: Record<string, number> }) => {
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return null;
    let cumAngle = -Math.PI / 2;
    const R = 44, cx = 56, cy = 56;

    const slices = Object.entries(data).map(([label, count], index) => {
      const angle = (count / total) * 2 * Math.PI;
      const x1 = cx + R * Math.cos(cumAngle);
      const y1 = cy + R * Math.sin(cumAngle);
      cumAngle += angle;
      const x2 = cx + R * Math.cos(cumAngle);
      const y2 = cy + R * Math.sin(cumAngle);
      const large = angle > Math.PI ? 1 : 0;
      const color = GENRE_COLORS[index % GENRE_COLORS.length];
      return { label, count, pct: Math.round((count / total) * 100), path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} Z`, color };
    });

    return (
      <div className="flex items-center gap-5">
        <svg width="112" height="112" viewBox="0 0 112 112" className="flex-shrink-0">
          {slices.map((s, i) => (
            <path key={i} d={s.path} fill={s.color} opacity="0.85" />
          ))}
          <circle cx={cx} cy={cy} r="26" fill="var(--color-bg-card, #1a1a2e)" />
          <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{total}</text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8">화</text>
        </svg>
        <div className="space-y-1.5 flex-1 max-h-[112px] overflow-y-auto pr-1">
          {slices.sort((a, b) => b.count - a.count).map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-text-secondary truncate">{s.label}</span>
              <span className="font-bold text-text-primary ml-auto pl-3">{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="pt-24 pb-16 px-4 sm:px-8 max-w-5xl mx-auto">

        {/* 헤더 */}
        <div className="mb-10 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/dashboard" className="text-text-muted hover:text-text-primary transition-colors text-sm">← 홈으로</Link>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-extrabold text-text-primary">
                <span className="gradient-text">{viewYear}년 {MONTH_KR[viewMonth - 1]}</span>
                <span className="ml-3 text-2xl">리캡 📚</span>
              </h1>
              <p className="text-text-muted mt-1 text-sm">지난 한 달간의 웹툰 기록을 돌아보세요</p>
            </div>

            {/* 월 이동 */}
            <div className="flex items-center gap-2">
              <button onClick={movePrev} className="w-9 h-9 rounded-xl bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent-purple/40 transition-all cursor-pointer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <span className="text-sm font-semibold text-text-primary min-w-[90px] text-center">{viewYear}년 {MONTH_KR[viewMonth - 1]}</span>
              <button onClick={moveNext} disabled={isPrevMonth()} className="w-9 h-9 rounded-xl bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent-purple/40 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>
        </div>

        {monthRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 glass rounded-3xl animate-fade-in-up">
            <div className="w-20 h-20 rounded-2xl bg-accent-purple/10 flex items-center justify-center mb-5">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent-purple">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <p className="text-xl font-bold text-text-primary mb-2">{viewYear}년 {MONTH_KR[viewMonth - 1]} 기록이 없습니다</p>
            <p className="text-sm text-text-muted mb-6 text-center">이 기간에 기록된 웹툰이 없어요.<br/>URL을 붙여넣어 기록을 쌓아보세요!</p>
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all">
              기록 추가하러 가기
            </Link>
          </div>
        ) : (
          <div className="space-y-6">

            {/* ── Row 1: 핵심 KPI 카드 4종 ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in-up">
              {/* 읽은 화수 */}
              <div className="glass rounded-2xl p-5 text-center relative overflow-hidden">
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-accent-purple/10 blur-xl" />
                <p className="text-4xl font-extrabold gradient-text mb-0.5">{monthRecords.length}</p>
                <p className="text-xs text-text-muted">읽은 화수</p>
              </div>
              {/* 작품 수 */}
              <div className="glass rounded-2xl p-5 text-center relative overflow-hidden">
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-accent-blue/10 blur-xl" />
                <p className="text-4xl font-extrabold gradient-text mb-0.5">{stats?.uniqueTitles}</p>
                <p className="text-xs text-text-muted">읽은 작품</p>
              </div>
              {/* 최장 연속 */}
              <div className="glass rounded-2xl p-5 text-center relative overflow-hidden">
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-accent-green/10 blur-xl" />
                <p className="text-4xl font-extrabold gradient-text mb-0.5">{stats?.maxStreak}</p>
                <p className="text-xs text-text-muted">최장 연속 일수 🔥</p>
              </div>
              {/* 하루 평균 */}
              <div className="glass rounded-2xl p-5 text-center relative overflow-hidden">
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-accent-pink/10 blur-xl" />
                <p className="text-4xl font-extrabold gradient-text mb-0.5">
                  {(monthRecords.length / new Date(viewYear, viewMonth, 0).getDate()).toFixed(1)}
                </p>
                <p className="text-xs text-text-muted">하루 평균 화수</p>
              </div>
            </div>

            {/* ── Row 2: 요일 바 + 히트맵 캘린더 ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in-up" style={{ animationDelay: '0.08s' }}>

              {/* 요일별 바 차트 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-accent-purple to-accent-blue" />
                  요일별 독서 패턴
                </h2>
                <div className="flex items-end gap-2 h-32">
                  {stats?.byDow.map((count, i) => {
                    const pct = stats.maxDow > 0 ? (count / stats.maxDow) * 100 : 0;
                    const isTop = i === stats.topDow;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-[10px] text-text-muted">{count > 0 ? count : ''}</span>
                        <div className="w-full rounded-t-lg transition-all duration-700" style={{
                          height: `${Math.max(pct, 4)}%`,
                          background: isTop ? 'linear-gradient(to top, #8B5CF6, #60A5FA)' : 'rgba(139,92,246,0.18)',
                          boxShadow: isTop ? '0 0 12px rgba(139,92,246,0.4)' : 'none',
                        }} />
                        <span className={`text-[11px] font-semibold ${isTop ? 'text-accent-purple' : 'text-text-muted'}`}>{DAY_LABELS[i]}</span>
                      </div>
                    );
                  })}
                </div>
                {stats && (
                  <p className="mt-4 text-xs text-text-muted text-center">
                    <span className="text-accent-purple font-bold">{DAY_LABELS[stats.topDow]}요일</span>에 가장 많이 읽었어요 ({stats.maxDow}화)
                  </p>
                )}
              </div>

              {/* 히트맵 캘린더 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-bold text-text-primary mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-accent-pink to-accent-purple" />
                  날짜별 독서 현황
                </h2>
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {DAY_LABELS.map((d) => (
                    <div key={d} className="text-center text-[10px] text-text-muted font-medium">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, idx) => {
                    if (!day) return <div key={`empty-${idx}`} />;
                    const dateKey = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const count = stats?.byDate[dateKey] || 0;
                    const intensity = count > 0 ? Math.ceil((count / maxDayCount) * 4) : 0;
                    const bgMap = ['bg-surface', 'bg-accent-purple/20', 'bg-accent-purple/40', 'bg-accent-purple/65', 'bg-accent-purple'];
                    return (
                      <div
                        key={day}
                        title={count > 0 ? `${day}일: ${count}화` : `${day}일`}
                        className={`aspect-square rounded-sm ${bgMap[intensity]} transition-all cursor-default flex items-center justify-center`}
                        style={intensity === 4 ? { boxShadow: '0 0 6px rgba(139,92,246,0.5)' } : {}}
                      >
                        <span className="text-[8px] text-white/50 leading-none">{day}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-end gap-1.5 mt-3">
                  <span className="text-[10px] text-text-muted">적음</span>
                  {['bg-surface', 'bg-accent-purple/20', 'bg-accent-purple/40', 'bg-accent-purple/65', 'bg-accent-purple'].map((bg, i) => (
                    <div key={i} className={`w-3 h-3 rounded-sm ${bg}`} />
                  ))}
                  <span className="text-[10px] text-text-muted">많음</span>
                </div>
              </div>
            </div>

            {/* ── Row 3: 플랫폼 도넛 + 시간대 + 최다 독파 작품 ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-fade-in-up" style={{ animationDelay: '0.14s' }}>

              {/* 플랫폼별 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-accent-green to-accent-blue" />
                  장르별 독서
                </h2>
                {stats && <DonutChart data={stats.countByGenre} />}
              </div>

              {/* 시간대별 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-yellow-400 to-orange-400" />
                  주로 읽는 시간대
                </h2>
                <div className="space-y-3">
                  {stats?.timeLabels.map((label, i) => {
                    const count = stats.timeSlots[i];
                    const total = stats.timeSlots.reduce((a, b) => a + b, 0);
                    const pct = total > 0 ? (count / total) * 100 : 0;
                    const isTop = i === stats.topTimeIdx;
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={`font-medium ${isTop ? 'text-accent-purple' : 'text-text-muted'}`}>{label}</span>
                          <span className={`font-bold ${isTop ? 'text-text-primary' : 'text-text-muted'}`}>{Math.round(pct)}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-surface overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${pct}%`,
                              background: isTop ? 'linear-gradient(to right, #8B5CF6, #60A5FA)' : 'rgba(139,92,246,0.25)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 이달의 픽 — 1위 작품 강조 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-sm font-bold text-text-primary mb-5 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-yellow-400 to-pink-500" />
                  이달의 픽 🏆
                </h2>
                {stats?.topTitles[0] && (
                  <div>
                    <div className="w-full h-20 rounded-2xl bg-gradient-to-br from-accent-purple/30 to-accent-blue/30 flex items-center justify-center mb-4 border border-accent-purple/20">
                      <div className="text-center">
                        <p className="text-2xl font-extrabold text-text-primary truncate px-2">{stats.topTitles[0].title}</p>
                        <p className="text-xs text-text-muted mt-0.5">{stats.topTitles[0].platform}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-text-muted">이번 달 읽은 화</span>
                      <span className="text-lg font-extrabold gradient-text">{stats.topTitles[0].count}화</span>
                    </div>
                    <div className="mt-3 space-y-1">
                      {stats.topTitles.slice(1, 4).map((t, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
                          <span className="w-4 text-text-muted font-medium">{i + 2}위</span>
                          <span className="flex-1 truncate text-text-secondary">{t.title}</span>
                          <span className="font-bold text-text-primary">{t.count}화</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Row 4: 전체 독서 목록 ── */}
            <div className="glass rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="px-6 py-4 border-b border-border-custom flex items-center justify-between">
                <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-gradient-to-b from-accent-blue to-accent-green" />
                  이달의 독서 목록
                </h2>
                <span className="text-xs text-text-muted">{monthRecords.length}개</span>
              </div>
              <div className="divide-y divide-border-custom/50 max-h-[480px] overflow-y-auto">
                {monthRecords.map((record, i) => {
                  const pc = PLATFORM_COLORS[record.platform] || { bg: 'bg-accent-purple/15', text: 'text-accent-purple', dot: '#8B5CF6' };
                  return (
                    <div key={record.id} className="flex items-center gap-3 px-6 py-3 hover:bg-surface/40 transition-colors">
                      <span className="text-xs font-bold text-text-muted min-w-[22px] text-right">{i + 1}</span>
                      <div className={`w-7 h-7 rounded-lg ${pc.bg} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-[9px] font-black" style={{ color: pc.dot }}>{record.platform.charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">{record.title}</p>
                        <p className={`text-[10px] font-medium ${pc.text}`}>{record.platform}</p>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-accent-blue/15 text-accent-blue flex-shrink-0">
                        {record.episodeNo}화
                      </span>
                      <span className="text-[10px] text-text-muted flex-shrink-0 min-w-[60px] text-right">
                        {new Date(record.readAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                      </span>
                      <a href={record.url} target="_blank" rel="noopener noreferrer"
                        className="w-6 h-6 rounded-md bg-surface flex items-center justify-center text-text-muted hover:text-accent-blue hover:bg-accent-blue/10 transition-colors">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                          <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
