import { getCurrentUserId } from './auth-util';

const getFollowKey = () => `webtoon_recap_following_${getCurrentUserId()}`;
const getFollowerCountsKey = () => `webtoon_recap_follower_counts_${getCurrentUserId()}`;

/** 내가 팔로우 중인 유저 ID 목록 조회 */
export function getFollowedUserIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getFollowKey());
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/** 특정 유저를 팔로우 중인지 확인 */
export function isFollowingUser(userId: string): boolean {
  return getFollowedUserIds().includes(userId);
}

/** 팔로우 토글 (팔로우 중이면 언팔, 아니면 팔로우). 최종 팔로우 여부 반환 */
export function toggleFollowUser(userId: string): boolean {
  const current = getFollowedUserIds();
  let updated: string[];
  let following: boolean;

  if (current.includes(userId)) {
    updated = current.filter((id) => id !== userId);
    following = false;
  } else {
    updated = [...current, userId];
    following = true;
  }

  localStorage.setItem(getFollowKey(), JSON.stringify(updated));
  return following;
}

/** 팔로우한 유저 수 (내 following 카운트) */
export function getFollowingCount(): number {
  return getFollowedUserIds().length;
}

// ── 팔로워 수 오버라이드 (팔로우/언팔 시 상대방 팔로워 수를 로컬에 반영) ──

function getFollowerCounts(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getFollowerCountsKey());
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function saveFollowerCounts(counts: Record<string, number>): void {
  localStorage.setItem(getFollowerCountsKey(), JSON.stringify(counts));
}

/** 특정 유저의 커스텀 팔로워 수 조회 (없으면 baseCount 사용) */
export function getFollowerCount(userId: string, baseCount: number): number {
  const counts = getFollowerCounts();
  return counts[userId] !== undefined ? counts[userId] : baseCount;
}

/** 팔로우/언팔 시 상대방 팔로워 수를 +1/-1로 저장 */
export function adjustFollowerCount(userId: string, baseCount: number, delta: 1 | -1): void {
  const counts = getFollowerCounts();
  const current = counts[userId] !== undefined ? counts[userId] : baseCount;
  counts[userId] = Math.max(0, current + delta);
  saveFollowerCounts(counts);
}
