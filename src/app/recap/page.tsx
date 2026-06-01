'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { getReadingHistory, ReadingRecord } from '@/lib/reading-history';

// 특정 연/월의 기록만 필터
function getMonthRecords(records: ReadingRecord[], year: number, month: number) {
  return records.filter((r) => {
    const d = new Date(r.readAt);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
}

// 요일 레이블
const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const MONTH_KR = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

export default function RecapPage() {
  const [history, setHistory] = useState<ReadingRecord[]>([]);
  const [viewYear, setViewYear] = useState(0);
  const [viewMonth, setViewMonth] = useState(0);

  useEffect(() => {
    const all = getReadingHistory();
    setHistory(all);

    const now = new Date();
    // 기본: 지난 달
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    setViewYear(prev.getFullYear());
    setViewMonth(prev.getMonth() + 1);
  }, []);

  const monthRecords = useMemo(
    () => getMonthRecords(history, viewYear, viewMonth),
    [history, viewYear, viewMonth]
  );

  // 통계 계산
  const stats = useMemo(() => {
    if (monthRecords.length === 0) return null;

    const uniqueTitles = new Set(monthRecords.map((r) => r.titleId));

    // 가장 많이 읽은 작품
    const countByTitle: Record<string, { title: string; count: number }> = {};
    monthRecords.forEach((r) => {
      if (!countByTitle[r.titleId]) countByTitle[r.titleId] = { title: r.title, count: 0 };
      countByTitle[r.titleId].count++;
    });
    const topTitle = Object.values(countByTitle).sort((a, b) => b.count - a.count)[0];

    // 요일별 집계
    const byDow = Array(7).fill(0);
    monthRecords.forEach((r) => {
      byDow[new Date(r.readAt).getDay()]++;
    });
    const maxDow = Math.max(...byDow);
    const topDow = byDow.indexOf(maxDow);

    // 날짜별 집계 (히트맵용)
    const byDate: Record<string, number> = {};
    monthRecords.forEach((r) => {
      const key = r.readAt.slice(0, 10); // YYYY-MM-DD
      byDate[key] = (byDate[key] || 0) + 1;
    });

    return { uniqueTitles: uniqueTitles.size, topTitle, byDow, maxDow, topDow, byDate };
  }, [monthRecords]);

  // 이전/다음 달 이동
  const movePrev = () => {
    const d = new Date(viewYear, viewMonth - 2, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };
  const moveNext = () => {
    const now = new Date();
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const target = new Date(viewYear, viewMonth, 1); // 다음 달
    if (target <= prev) {
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth() + 1);
    }
  };

  const isPrevMonth = () => {
    const now = new Date();
    return viewYear === now.getFullYear() && viewMonth === now.getMonth(); // getMonth()는 현재 달의 -1
  };

  // 히트맵 날짜 배열 생성
  const calendarDays = useMemo(() => {
    if (!viewYear || !viewMonth) return [];
    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay();
    const lastDate = new Date(viewYear, viewMonth, 0).getDate();
    const days: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= lastDate; d++) days.push(d);
    return days;
  }, [viewYear, viewMonth]);

  const maxDayCount = useMemo(() => {
    if (!stats) return 1;
    return Math.max(1, ...Object.values(stats.byDate));
  }, [stats]);

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <main className="pt-24 pb-16 px-8 max-w-5xl mx-auto">

        {/* 헤더 */}
        <div className="mb-10 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/dashboard" className="text-text-muted hover:text-text-primary transition-colors text-sm">
              ← 홈으로
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-text-primary">
                <span className="gradient-text">{viewYear}년 {MONTH_KR[viewMonth - 1]}</span>
                <span className="ml-3 text-2xl">리캡 📚</span>
              </h1>
              <p className="text-text-muted mt-1 text-sm">지난 한 달간의 웹툰 기록을 돌아보세요</p>
            </div>

            {/* 월 이동 */}
            <div className="flex items-center gap-2">
              <button
                onClick={movePrev}
                className="w-9 h-9 rounded-xl bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent-purple/40 transition-all cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <span className="text-sm font-semibold text-text-primary min-w-[90px] text-center">
                {viewYear}년 {MONTH_KR[viewMonth - 1]}
              </span>
              <button
                onClick={moveNext}
                disabled={isPrevMonth()}
                className="w-9 h-9 rounded-xl bg-surface border border-border-custom flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent-purple/40 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          </div>
        </div>

        {monthRecords.length === 0 ? (
          /* 기록 없음 */
          <div className="flex flex-col items-center justify-center py-32 glass rounded-3xl animate-fade-in-up">
            <div className="w-20 h-20 rounded-2xl bg-accent-purple/10 flex items-center justify-center mb-5">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent-purple">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <p className="text-xl font-bold text-text-primary mb-2">{viewYear}년 {MONTH_KR[viewMonth - 1]} 기록이 없습니다</p>
            <p className="text-sm text-text-muted mb-6 text-center">
              이 기간에 기록된 웹툰이 없어요.<br/>URL을 붙여넣어 기록을 쌓아보세요!
            </p>
            <Link href="/dashboard" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all">
              기록 추가하러 가기
            </Link>
          </div>
        ) : (
          <div className="space-y-8">

            {/* 핵심 통계 카드 */}
            <div className="grid grid-cols-3 gap-5 animate-fade-in-up">
              <div className="glass rounded-2xl p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-accent-purple/15 flex items-center justify-center mx-auto mb-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-purple">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </div>
                <p className="text-4xl font-extrabold gradient-text mb-1">{monthRecords.length}</p>
                <p className="text-sm text-text-muted">읽은 화수</p>
              </div>
              <div className="glass rounded-2xl p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-accent-blue/15 flex items-center justify-center mx-auto mb-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-blue">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                  </svg>
                </div>
                <p className="text-4xl font-extrabold gradient-text mb-1">{stats?.uniqueTitles}</p>
                <p className="text-sm text-text-muted">작품 수</p>
              </div>
              <div className="glass rounded-2xl p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-accent-pink/15 flex items-center justify-center mx-auto mb-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-pink">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <p className="text-2xl font-extrabold gradient-text mb-1 truncate px-2">{stats?.topTitle?.title || '-'}</p>
                <p className="text-sm text-text-muted">가장 많이 읽은 작품</p>
              </div>
            </div>

            {/* 요일별 독서 패턴 + 히트맵 캘린더 */}
            <div className="grid grid-cols-2 gap-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>

              {/* 요일별 바 차트 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-base font-bold text-text-primary mb-5 flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-gradient-to-b from-accent-purple to-accent-blue" />
                  요일별 독서 패턴
                </h2>
                <div className="flex items-end gap-2 h-28">
                  {stats?.byDow.map((count, i) => {
                    const pct = stats.maxDow > 0 ? (count / stats.maxDow) * 100 : 0;
                    const isTop = i === stats.topDow;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-[10px] text-text-muted">{count > 0 ? count : ''}</span>
                        <div className="w-full rounded-t-md transition-all duration-500" style={{
                          height: `${Math.max(pct, 4)}%`,
                          background: isTop
                            ? 'linear-gradient(to top, #8B5CF6, #60A5FA)'
                            : 'rgba(139,92,246,0.2)',
                        }} />
                        <span className={`text-[11px] font-medium ${isTop ? 'text-accent-purple' : 'text-text-muted'}`}>
                          {DAY_LABELS[i]}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {stats && (
                  <p className="mt-4 text-xs text-text-muted text-center">
                    <span className="text-accent-purple font-semibold">{DAY_LABELS[stats.topDow]}요일</span>에 가장 많이 읽었어요 ({stats.maxDow}화)
                  </p>
                )}
              </div>

              {/* 히트맵 캘린더 */}
              <div className="glass rounded-2xl p-6">
                <h2 className="text-base font-bold text-text-primary mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-gradient-to-b from-accent-pink to-accent-purple" />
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
                    const bgMap = ['bg-surface', 'bg-accent-purple/20', 'bg-accent-purple/40', 'bg-accent-purple/65', 'bg-accent-purple/90'];
                    return (
                      <div
                        key={day}
                        title={count > 0 ? `${day}일: ${count}화` : `${day}일`}
                        className={`aspect-square rounded-sm ${bgMap[intensity]} transition-all cursor-default flex items-center justify-center`}
                      >
                        <span className="text-[8px] text-white/60 leading-none">{day}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-end gap-1.5 mt-3">
                  <span className="text-[10px] text-text-muted">적음</span>
                  {['bg-surface', 'bg-accent-purple/20', 'bg-accent-purple/40', 'bg-accent-purple/65', 'bg-accent-purple/90'].map((bg, i) => (
                    <div key={i} className={`w-3 h-3 rounded-sm ${bg}`} />
                  ))}
                  <span className="text-[10px] text-text-muted">많음</span>
                </div>
              </div>
            </div>

            {/* 읽은 목록 */}
            <div className="glass rounded-2xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="px-6 py-4 border-b border-border-custom flex items-center justify-between">
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-gradient-to-b from-accent-blue to-accent-green" />
                  이달의 독서 목록
                </h2>
                <span className="text-xs text-text-muted">{monthRecords.length}개</span>
              </div>
              <div className="divide-y divide-border-custom/50">
                {monthRecords.map((record, i) => (
                  <div key={record.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-surface/40 transition-colors">
                    <span className="text-sm font-bold text-text-muted min-w-[24px] text-right">{i + 1}</span>
                    <div className="w-8 h-8 rounded-lg bg-[#03C75A]/15 flex items-center justify-center flex-shrink-0">
                      <div className="w-5 h-5 rounded bg-[#03C75A] flex items-center justify-center">
                        <span className="text-white font-bold text-[9px] leading-none">N</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">{record.title}</p>
                      <p className="text-xs text-text-muted">{record.platform}</p>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-accent-blue/15 text-accent-blue flex-shrink-0">
                      {record.episodeNo}화
                    </span>
                    <span className="text-xs text-text-muted flex-shrink-0 min-w-[72px] text-right">
                      {new Date(record.readAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                    </span>
                    <a
                      href={record.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center text-text-muted hover:text-accent-blue hover:bg-accent-blue/10 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
