import { getCurrentUserId } from './auth-util';

export interface Review {
  id: string;
  titleId: string;       // 읽기 기록의 titleId
  title: string;         // 웹툰 제목
  rating: number;        // 1~5 별점
  content: string;       // 감상평 텍스트
  createdAt: string;     // ISO date string
  updatedAt: string;
}

const getStorageKey = () => `webtoon_reviews_${getCurrentUserId()}`;

export function getReviews(): Review[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return [];
    const reviews: Review[] = JSON.parse(raw);
    return reviews.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

export function getReviewForTitle(titleId: string): Review | undefined {
  return getReviews().find((r) => r.titleId === titleId);
}

export function upsertReview(data: { titleId: string; title: string; rating: number; content: string }): Review {
  const reviews = getReviews();
  const now = new Date().toISOString();
  const existing = reviews.find((r) => r.titleId === data.titleId);

  let updated: Review[];
  let result: Review;

  if (existing) {
    result = { ...existing, rating: data.rating, content: data.content, updatedAt: now };
    updated = reviews.map((r) => (r.titleId === data.titleId ? result : r));
  } else {
    result = {
      id: `review-${Date.now()}`,
      titleId: data.titleId,
      title: data.title,
      rating: data.rating,
      content: data.content,
      createdAt: now,
      updatedAt: now,
    };
    updated = [result, ...reviews];
  }

  localStorage.setItem(getStorageKey(), JSON.stringify(updated));
  return result;
}

export function deleteReview(titleId: string): void {
  const updated = getReviews().filter((r) => r.titleId !== titleId);
  localStorage.setItem(getStorageKey(), JSON.stringify(updated));
}
