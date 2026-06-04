// 관리자 인증 정보 (하드코딩)
export const ADMIN_CREDENTIALS = {
  email: 'kth@gmail.com',
  password: 'roselove970211',
};

const ADMIN_SESSION_KEY = 'admin_session';
const ADMIN_CATALOG_KEY = 'admin_webtoon_catalog';

export interface AdminWebtoon {
  id: string;
  title: string;
  author: string;
  totalEpisodes: number;
  status: '연재중' | '완결' | '휴재';
  platform: string;
  genres: string[];
  updateDays?: string[];
  coverGradient: string;
  addedAt: string;
  updatedAt: string;
}

// ──────────────────────────────
// 인증
// ──────────────────────────────

export function adminLogin(email: string, password: string): boolean {
  if (
    email.trim() === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  ) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
    return true;
  }
  return false;
}

export function adminLogout(): void {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
}

// ──────────────────────────────
// 웹툰 카탈로그 CRUD
// ──────────────────────────────

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)',
  'linear-gradient(135deg, #f5576c 0%, #ff6e7f 100%)',
];

function randomGradient(): string {
  return GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];
}

export function getAdminCatalog(): AdminWebtoon[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ADMIN_CATALOG_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AdminWebtoon[];
  } catch {
    return [];
  }
}

function saveCatalog(catalog: AdminWebtoon[]): void {
  localStorage.setItem(ADMIN_CATALOG_KEY, JSON.stringify(catalog));
}

const ADMIN_LAST_UPDATE_KEY = 'admin_catalog_last_update';

export function autoUpdateCatalogEpisodes(): void {
  if (typeof window === 'undefined') return;
  const now = new Date();
  now.setHours(0, 0, 0, 0); // 당일 자정 기준

  const lastUpdateStr = localStorage.getItem(ADMIN_LAST_UPDATE_KEY);
  if (!lastUpdateStr) {
    localStorage.setItem(ADMIN_LAST_UPDATE_KEY, now.getTime().toString());
    return;
  }

  const lastUpdate = new Date(parseInt(lastUpdateStr, 10));
  if (isNaN(lastUpdate.getTime())) {
    localStorage.setItem(ADMIN_LAST_UPDATE_KEY, now.getTime().toString());
    return;
  }

  const diffTime = now.getTime() - lastUpdate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return; // 이미 오늘 업데이트 됨

  const catalog = getAdminCatalog();
  let updated = false;
  const DAY_MAP = ['일', '월', '화', '수', '목', '금', '토'];

  for (let i = 1; i <= diffDays; i++) {
    const checkDate = new Date(lastUpdate.getTime() + i * 24 * 60 * 60 * 1000);
    const dayStr = DAY_MAP[checkDate.getDay()];
    
    for (const w of catalog) {
      if (w.status === '연재중' && w.updateDays && w.updateDays.includes(dayStr)) {
        w.totalEpisodes += 1;
        w.updatedAt = new Date().toISOString();
        updated = true;
      }
    }
  }

  if (updated) {
    saveCatalog(catalog);
  }
  
  localStorage.setItem(ADMIN_LAST_UPDATE_KEY, now.getTime().toString());
}

export function addAdminWebtoon(
  data: Omit<AdminWebtoon, 'id' | 'coverGradient' | 'addedAt' | 'updatedAt'>
): AdminWebtoon {
  const catalog = getAdminCatalog();
  const now = new Date().toISOString();
  const webtoon: AdminWebtoon = {
    ...data,
    id: `admin-${Date.now()}`,
    coverGradient: randomGradient(),
    addedAt: now,
    updatedAt: now,
  };
  saveCatalog([webtoon, ...catalog]);
  return webtoon;
}

export function updateAdminWebtoon(
  id: string,
  data: Partial<Omit<AdminWebtoon, 'id' | 'addedAt' | 'coverGradient'>>
): void {
  const catalog = getAdminCatalog().map((w) =>
    w.id === id ? { ...w, ...data, updatedAt: new Date().toISOString() } : w
  );
  saveCatalog(catalog);
}

export function deleteAdminWebtoon(id: string): void {
  saveCatalog(getAdminCatalog().filter((w) => w.id !== id));
}

export const PLATFORMS = ['네이버웹툰', '카카오페이지', '레진코믹스', '투믹스', '봄툰', '기타'];
export const DAYS = ['월', '화', '수', '목', '금', '토', '일', '완결'];
export const GENRES = [
  '액션', '판타지', '무협', '로맨스', '일상', '드라마',
  '스릴러', '공포', '코미디', 'SF', '스포츠', '학원', '역사',
  '힐링', '아카데미', '19', '중세', '동양', '아포칼립스', '디스토피아', '서양', '게임',
];
