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

// ──────────────────────────────
// 시드 데이터 (초기 카탈로그)
// ──────────────────────────────

const SEED_WEBTOONS: Omit<AdminWebtoon, 'id' | 'coverGradient' | 'addedAt' | 'updatedAt'>[] = [
  { title: '빌런의 순정', author: '수민', totalEpisodes: 24, status: '연재중', platform: '네이버웹툰', genres: ['로맨스'], updateDays: ['월'] },
  { title: '좀비묵시록', author: '달아, 아쿠아콘, 경우', totalEpisodes: 125, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지', '스릴러'], updateDays: ['수'] },
  { title: '연애리뷰', author: '송채윤, 평강, 라희', totalEpisodes: 68, status: '연재중', platform: '네이버웹툰', genres: ['로맨스'], updateDays: ['금'] },
  { title: '검 먹는 소드마스터', author: '양명', totalEpisodes: 25, status: '연재중', platform: '네이버웹툰', genres: ['판타지', '액션'], updateDays: ['토'] },
  { title: '우주천마 3077', author: '산하, 김대영', totalEpisodes: 91, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지', '무협'], updateDays: ['화'] },
  { title: '어린이집 다니는 구나', author: '구나', totalEpisodes: 178, status: '연재중', platform: '네이버웹툰', genres: ['일상'], updateDays: ['수'] },
  { title: '대공비가 체질입니다', author: 'LICO, 챰이', totalEpisodes: 45, status: '연재중', platform: '네이버웹툰', genres: ['로맨스', '판타지'], updateDays: ['목'] },
  { title: '이혼자녀', author: '051', totalEpisodes: 19, status: '연재중', platform: '네이버웹툰', genres: ['드라마'], updateDays: ['일'] },
  { title: '상사폭행', author: '레블 스튜디오, 이도엽', totalEpisodes: 10, status: '연재중', platform: '네이버웹툰', genres: ['액션', '드라마'], updateDays: ['월'] },
  { title: '다정한 침입자', author: '이니', totalEpisodes: 46, status: '연재중', platform: '네이버웹툰', genres: ['로맨스'], updateDays: ['화'] },
  { title: '몬스터와 힐링하는 s급 헌터', author: '팀 더 자크, 손이도', totalEpisodes: 45, status: '연재중', platform: '네이버웹툰', genres: ['판타지', '액션'], updateDays: ['수'] },
  { title: '신화급 귀속 아이템을 손에 넣었다', author: '판테라, 헤스', totalEpisodes: 176, status: '연재중', platform: '네이버웹툰', genres: ['판타지', '액션', '학원'], updateDays: ['금'] },
  { title: '잔불의 기사', author: '환댕', totalEpisodes: 241, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지'], updateDays: ['토'] },
  { title: '영업 천재가 되었다', author: '혜림', totalEpisodes: 100, status: '연재중', platform: '네이버웹툰', genres: ['판타지'], updateDays: ['월'] },
  { title: '변경백의 10클래스 망나니', author: '양평, 시연', totalEpisodes: 7, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지'], updateDays: ['화'] },
  { title: '시리도록 불꽃처럼', author: '김인호', totalEpisodes: 78, status: '연재중', platform: '네이버웹툰', genres: ['무협', '액션'], updateDays: ['목'] },
  { title: '죽여주는 변호사', author: '김정현', totalEpisodes: 27, status: '휴재', platform: '네이버웹툰', genres: ['코미디', '판타지', '액션'], updateDays: [] },
  { title: '조선야차', author: '두엽, 지존세호, 미노', totalEpisodes: 6, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지'], updateDays: ['일'] },
  { title: '천재 타자가 강속구를 숨김', author: '황지성, 스튜디오MW', totalEpisodes: 118, status: '연재중', platform: '네이버웹툰', genres: ['스포츠'], updateDays: ['화'] },
  { title: '회귀한 공작가의 막내도련님은 암살자', author: '스윙뱃', totalEpisodes: 119, status: '연재중', platform: '네이버웹툰', genres: ['액션', '판타지', '학원'], updateDays: ['수'] },
  { title: '먹는 인생 2', author: '홍끼', totalEpisodes: 50, status: '연재중', platform: '네이버웹툰', genres: ['일상'], updateDays: ['금'] },
  { title: '파브르 in 사천당가', author: '지대공마법소년, 크라켄', totalEpisodes: 85, status: '연재중', platform: '네이버웹툰', genres: ['무협', '판타지', '액션'], updateDays: ['토'] },
  { title: '샤워 순서 너마저...!', author: '유기', totalEpisodes: 16, status: '휴재', platform: '네이버웹툰', genres: ['드라마', '일상', '코미디'], updateDays: [] },
  { title: '귀촌리', author: '황양', totalEpisodes: 93, status: '연재중', platform: '네이버웹툰', genres: ['스릴러', '공포'], updateDays: ['월'] },
  { title: '소녀의 세계', author: '모랑지', totalEpisodes: 486, status: '연재중', platform: '네이버웹툰', genres: ['드라마', '학원'], updateDays: ['화'] },
  { title: '샤MONEY즘', author: '나락', totalEpisodes: 48, status: '연재중', platform: '네이버웹툰', genres: ['판타지'], updateDays: ['수'] },
  { title: '백수세끼', author: '치즈', totalEpisodes: 278, status: '연재중', platform: '네이버웹툰', genres: ['드라마', '로맨스'], updateDays: ['목'] },
  { title: '똑 닮은 딸', author: '이담', totalEpisodes: 205, status: '연재중', platform: '네이버웹툰', genres: ['스릴러', '공포'], updateDays: ['금'] },
  { title: '참교육', author: '채용택, 한가람', totalEpisodes: 244, status: '연재중', platform: '네이버웹툰', genres: ['액션', '학원'], updateDays: ['토'] },
  { title: '아포칼립스에 집을 숨김', author: 'DD, 송지형', totalEpisodes: 102, status: '연재중', platform: '네이버웹툰', genres: ['판타지', 'SF'], updateDays: ['일'] },
  { title: '절대검감', author: '김두루미, 티아이', totalEpisodes: 181, status: '휴재', platform: '네이버웹툰', genres: ['무협', '액션'], updateDays: [] },
  { title: '환생천마', author: 'JP, 부겸', totalEpisodes: 117, status: '연재중', platform: '네이버웹툰', genres: ['무협', '액션'], updateDays: ['월', '목'] },
];

function seedCatalogIfEmpty(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(ADMIN_CATALOG_KEY);
    if (raw && JSON.parse(raw).length > 0) return; // 이미 데이터 있으면 스킵
    const now = new Date().toISOString();
    const seeded: AdminWebtoon[] = SEED_WEBTOONS.map((w, i) => ({
      ...w,
      id: `seed-${i + 1}`,
      coverGradient: GRADIENTS[i % GRADIENTS.length],
      addedAt: now,
      updatedAt: now,
    }));
    localStorage.setItem(ADMIN_CATALOG_KEY, JSON.stringify(seeded));
  } catch {
    // ignore
  }
}

export function getAdminCatalog(): AdminWebtoon[] {
  if (typeof window === 'undefined') return [];
  try {
    seedCatalogIfEmpty(); // 빈 경우 시드 데이터 주입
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
