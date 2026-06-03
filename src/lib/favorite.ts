const STORAGE_KEY = 'webtoon_favorites';

/**
 * 즐겨찾기 목록 조회
 */
export function getFavoriteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * 특정 웹툰의 즐겨찾기 여부 확인
 */
export function isFavorite(webtoonId: string): boolean {
  const favorites = getFavoriteIds();
  return favorites.includes(webtoonId);
}

/**
 * 즐겨찾기 토글 (추가/삭제)
 * @returns 변경된 후의 즐겨찾기 상태 (true: 추가됨, false: 삭제됨)
 */
export function toggleFavorite(webtoonId: string): boolean {
  const favorites = getFavoriteIds();
  const index = favorites.indexOf(webtoonId);
  let isNowFavorite = false;

  if (index === -1) {
    // 추가
    favorites.push(webtoonId);
    isNowFavorite = true;
  } else {
    // 삭제
    favorites.splice(index, 1);
    isNowFavorite = false;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  return isNowFavorite;
}
