export interface ReadingRecord {
  id: string;
  titleId: string;
  title: string;
  episodeNo: number;
  thumbnail: string | null;
  platform: string;
  readAt: string; // ISO date string
  url: string;
}

import { getCurrentUserId } from './auth-util';

const getStorageKey = () => `webtoon_reading_history_${getCurrentUserId()}`;

/** 네이버 웹툰 URL에서 titleId, no(화수) 파싱 */
export function parseNaverWebtoonUrl(url: string): { titleId: string; no: number } | null {
  try {
    const parsed = new URL(url.trim());
    if (!parsed.hostname.includes('comic.naver.com')) return null;

    const titleId = parsed.searchParams.get('titleId');
    const no = parsed.searchParams.get('no');

    if (!titleId) return null;

    return {
      titleId,
      no: no ? parseInt(no, 10) : 1,
    };
  } catch {
    return null;
  }
}

/** 전체 읽기 기록 조회 (최신순) */
export function getReadingHistory(): ReadingRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return [];
    const records: ReadingRecord[] = JSON.parse(raw);
    return records.sort((a, b) => new Date(b.readAt).getTime() - new Date(a.readAt).getTime());
  } catch {
    return [];
  }
}

/** 읽기 기록 추가 (동일 titleId+episodeNo면 날짜 업데이트) */
export function addReadingRecord(record: Omit<ReadingRecord, 'id' | 'readAt'>): ReadingRecord {
  const history = getReadingHistory();

  // 동일 화 기록이 이미 있으면 날짜만 갱신
  const existingIdx = history.findIndex(
    (r) => r.titleId === record.titleId && r.episodeNo === record.episodeNo
  );

  const newRecord: ReadingRecord = {
    ...record,
    id: `record-${Date.now()}`,
    readAt: new Date().toISOString(),
  };

  let updated: ReadingRecord[];
  if (existingIdx !== -1) {
    updated = [...history];
    updated[existingIdx] = { ...updated[existingIdx], readAt: newRecord.readAt };
  } else {
    updated = [newRecord, ...history];
  }

  localStorage.setItem(getStorageKey(), JSON.stringify(updated));
  return newRecord;
}

/** 기록 삭제 */
export function deleteReadingRecord(id: string): void {
  const history = getReadingHistory().filter((r) => r.id !== id);
  localStorage.setItem(getStorageKey(), JSON.stringify(history));
}

/** titleId 기준으로 가장 최근 읽은 화수 */
export function getLatestEpisodeForTitle(titleId: string): ReadingRecord | undefined {
  return getReadingHistory()
    .filter((r) => r.titleId === titleId)
    .sort((a, b) => b.episodeNo - a.episodeNo)[0];
}
