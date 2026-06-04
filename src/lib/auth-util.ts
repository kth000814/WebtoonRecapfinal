/**
 * 인증 관련 유틸리티 (스토리지 키 동적 생성용)
 */
export function getCurrentUserId(): string {
  if (typeof window === 'undefined') return 'guest';
  try {
    const raw = localStorage.getItem('webtoon-recap-current-user');
    if (raw) {
      const user = JSON.parse(raw);
      if (user && user.id) {
        return user.id;
      }
    }
    return 'guest';
  } catch {
    return 'guest';
  }
}
