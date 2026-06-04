/**
 * 월간 리캡 예시 데이터를 localStorage에 심어주는 함수들
 * 실제 사용자가 URL을 붙여넣기 전에도 리캡 화면을 미리볼 수 있게 합니다.
 */

import { ReadingRecord } from '@/lib/reading-history';
import { mockWebtoons } from '@/lib/mock-data';

import { getCurrentUserId } from './auth-util';

const getStorageKey = () => `webtoon_reading_history_${getCurrentUserId()}`;

/** 예시 데이터 이미 삽입 여부 플래그 키 */
const getSeededKey = () => `webtoon_recap_seeded_v2_${getCurrentUserId()}`;

const EXAMPLE_TITLES = mockWebtoons.slice(0, 10).map((w) => ({
  titleId: w.id,
  title: w.title,
  platform: w.platform,
}));

function makeRecord(
  title: { titleId: string; title: string; platform: string },
  episodeNo: number,
  readAt: Date
): ReadingRecord {
  return {
    id: `seed-${title.titleId}-${episodeNo}-${readAt.getTime()}`,
    titleId: title.titleId,
    title: title.title,
    episodeNo,
    thumbnail: null,
    platform: title.platform,
    readAt: readAt.toISOString(),
    url: `https://comic.naver.com/webtoon/detail?titleId=${title.titleId}&no=${episodeNo}`,
  };
}

/** 지난 달 예시 읽기 기록 생성 */
export function seedExampleReadingHistory(): void {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(getSeededKey())) return; // 이미 심었으면 건너뜀

  const now = new Date();
  // 지난 달
  const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
  const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const daysInMonth = new Date(prevYear, prevMonth, 0).getDate();

  const records: ReadingRecord[] = [];

  // 각 날짜별 랜덤하게 기록 생성 (일부 날짜는 많이, 일부는 적게)
  const readingPattern: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    // 주말에 더 많이 읽는 패턴
    const dow = new Date(prevYear, prevMonth - 1, d).getDay();
    const isWeekend = dow === 0 || dow === 6;
    const baseCount = isWeekend ? 4 : 2;
    // 특정 날짜는 몰아보기
    const binge = [5, 12, 19, 26].includes(d) ? 5 : 0;
    // 가끔 쉬는 날
    const skip = [8, 15, 22].includes(d);
    readingPattern.push(skip ? 0 : baseCount + binge + Math.floor(Math.random() * 3));
  }

  let titleIdx = 0;
  let episodeBase: Record<string, number> = {};
  EXAMPLE_TITLES.forEach((t) => { episodeBase[t.titleId] = 100 + Math.floor(Math.random() * 50); });

  for (let d = 1; d <= daysInMonth; d++) {
    const count = readingPattern[d - 1];
    for (let r = 0; r < count; r++) {
      const title = EXAMPLE_TITLES[titleIdx % EXAMPLE_TITLES.length];
      const ep = episodeBase[title.titleId]++;
      const readAt = new Date(prevYear, prevMonth - 1, d, 10 + r * 2, Math.floor(Math.random() * 60));
      records.push(makeRecord(title, ep, readAt));
      titleIdx++;
    }
  }

  // 기존 기록에 병합 (중복 제거)
  const existing: ReadingRecord[] = (() => {
    try { return JSON.parse(localStorage.getItem(getStorageKey()) || '[]'); } catch { return []; }
  })();
  const existingIds = new Set(existing.map((r) => r.id));
  const merged = [...existing, ...records.filter((r) => !existingIds.has(r.id))];

  localStorage.setItem(getStorageKey(), JSON.stringify(merged));
  localStorage.setItem(getSeededKey(), '1');
}
