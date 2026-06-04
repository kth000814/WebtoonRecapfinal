export interface Webtoon {
  id: string;
  title: string;
  author: string;
  coverColor: string;
  coverGradient: string;
  genres: string[];
  platform: string;
  status: '연재중' | '완결' | '휴재';
  totalEpisodes: number;
  readEpisodes: number;
  rating?: number;
  review?: string;
  lastReadDate: string;
  addedDate: string;
}

export interface User {
  id: string;
  email: string;
  nickname: string;
  profileImage?: string;
  followers: number;
  following: number;
  completedWorks: number;
  readingWorks: number;
  totalEpisodesRead: number;
  topGenres: string[];
  joinDate: string;
  age?: number;
  gender?: 'male' | 'female' | 'other' | '';
  privacyAge?: boolean;    // true = 공개
  privacyGender?: boolean; // true = 공개
  privacyProfile?: boolean; // true = 공개 프로필
}

export interface UserWebtoon {
  id: string;
  title: string;
  author: string;
  coverGradient: string;
  genres: string[];
  platform: string;
  status: '연재중' | '완결' | '휴재';
  totalEpisodes: number;
  currentEpisode?: number; // 현재 읽는 화 (읽는 중인 경우)
  rating?: number;         // 완독 시 별점
}

export interface ViewRecord {
  id: string;
  webtoonId: string;
  webtoonTitle: string;
  episodeNumber: number;
  readDate: string;
  platform: string;
}

export interface LikeRecord {
  id: string;
  webtoonId: string;
  webtoonTitle: string;
  likedDate: string;
}

export interface CommentRecord {
  id: string;
  webtoonId: string;
  webtoonTitle: string;
  comment: string;
  commentDate: string;
  likes: number;
  dislikes: number;
}

export const GENRES = [
  '액션', '판타지', '무협', '로맨스', '일상', '드라마', '아포칼립스',
  '스릴러', '공포', '코미디', 'SF', '스포츠', '학원',
  '역사', '요리', '음악', '게임', '디스토피아', '서양'
];

export const PLATFORMS = ['네이버웹툰', '카카오페이지', '레진코믹스', '투믹스', '봄툰'];

const webtoonNames = [
  '별빛의 검', '마법사의 귀환', '무한의 탑', '달빛 조각사',
  '왕의 기사', '심연의 전사', '불의 마법서', '천상의 날개',
  '바람의 속삭임', '그림자 왕국', '용의 후예', '빛과 어둠',
  '영혼의 검사', '시간의 문', '마지막 영웅', '붉은 달',
  '하늘의 성', '바다의 노래', '숲속의 비밀', '눈의 여왕'
];

const authorNames = [
  '김작가', '이작가', '박작가', '최작가', '정작가',
  '한작가', '오작가', '신작가', '강작가', '조작가'
];

const coverGradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
  'linear-gradient(135deg, #c3cfe2 0%, #f5f7fa 100%)',
  'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
  'linear-gradient(135deg, #f5576c 0%, #ff6e7f 100%)',
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)',
  'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
  'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
  'linear-gradient(135deg, #fdcbf1 0%, #e6dee9 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
];

const coverColors = [
  '#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a',
  '#a18cd1', '#ffecd2', '#ff9a9e', '#89f7fe', '#c3cfe2',
  '#e0c3fc', '#f5576c', '#667eea', '#00c6fb', '#d299c2',
  '#fbc2eb', '#fdcbf1', '#a1c4fd', '#ffecd2', '#ff9a9e',
];

export const mockWebtoons: Webtoon[] = webtoonNames.map((title, i) => ({
  id: `webtoon-${i + 1}`,
  title,
  author: authorNames[i % authorNames.length],
  coverColor: coverColors[i],
  coverGradient: coverGradients[i],
  genres: [GENRES[i % GENRES.length], GENRES[(i + 3) % GENRES.length]],
  platform: PLATFORMS[i % PLATFORMS.length],
  status: i % 5 === 0 ? '완결' : i % 7 === 0 ? '휴재' : '연재중',
  totalEpisodes: 50 + Math.floor(Math.random() * 200),
  readEpisodes: Math.floor(Math.random() * 150),
  rating: Math.floor(Math.random() * 5) + 6,
  lastReadDate: `2026-0${Math.floor(Math.random() * 5) + 1}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
  addedDate: `2025-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
}));

export const mockUser: User = {
  id: 'user-1',
  email: 'webtoon@example.com',
  nickname: '웹툰러버',
  followers: 0,
  following: 0,
  completedWorks: 0,
  readingWorks: 0,
  totalEpisodesRead: 0,
  topGenres: [],
  joinDate: '2025-03-15',
  privacyProfile: true, // 공개 기본값
};

export const mockViewRecords: ViewRecord[] = [];

export const mockLikeRecords: LikeRecord[] = [];

export const mockCommentRecords: CommentRecord[] = [];

export const mockOtherUsers: User[] = [
  {
    id: 'user-2',
    email: 'romance_king@example.com',
    nickname: '로맨스장인',
    followers: 128,
    following: 95,
    completedWorks: 34,
    readingWorks: 12,
    totalEpisodesRead: 3450,
    topGenres: ['로맨스', '드라마', '일상'],
    joinDate: '2024-05-10',
    privacyProfile: true, // 공개
  },
  {
    id: 'user-3',
    email: 'action_man@example.com',
    nickname: '액션매니아',
    followers: 512,
    following: 80,
    completedWorks: 55,
    readingWorks: 22,
    totalEpisodesRead: 6780,
    topGenres: ['액션', '무협', '판타지'],
    joinDate: '2024-01-15',
    privacyProfile: true, // 공개
  },
  {
    id: 'user-4',
    email: 'secret_reader@example.com',
    nickname: '비밀의독자',
    followers: 5,
    following: 12,
    completedWorks: 180,
    readingWorks: 4,
    totalEpisodesRead: 9800,
    topGenres: ['스릴러', 'SF', '공포'],
    joinDate: '2023-11-20',
    privacyProfile: false, // 비공개
  },
  {
    id: 'user-5',
    email: 'fantasy_star@example.com',
    nickname: '판타지별빛',
    followers: 84,
    following: 120,
    completedWorks: 28,
    readingWorks: 15,
    totalEpisodesRead: 2100,
    topGenres: ['판타지', '게임', '역사'],
    joinDate: '2025-01-02',
    privacyProfile: true, // 공개
  }
];

/** userId → { reading: UserWebtoon[], completed: UserWebtoon[] } */
export const userWebtoonLists: Record<string, { reading: UserWebtoon[]; completed: UserWebtoon[] }> = {
  'user-2': {
    reading: [
      { id: 'uw-2-r-1', title: '사랑의 계절', author: '박로맨', coverGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', genres: ['로맨스', '드라마'], platform: '네이버웹툰', status: '연재중', totalEpisodes: 120, currentEpisode: 87 },
      { id: 'uw-2-r-2', title: '달빛 아래서', author: '이달빛', coverGradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', genres: ['로맨스', '일상'], platform: '카카오페이지', status: '연재중', totalEpisodes: 80, currentEpisode: 55 },
      { id: 'uw-2-r-3', title: '봄날의 약속', author: '최봄봄', coverGradient: 'linear-gradient(135deg, #fdcbf1 0%, #e6dee9 100%)', genres: ['로맨스'], platform: '네이버웹툰', status: '연재중', totalEpisodes: 60, currentEpisode: 22 },
    ],
    completed: [
      { id: 'uw-2-c-1', title: '두 개의 하트', author: '김사랑', coverGradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', genres: ['로맨스', '드라마'], platform: '네이버웹툰', status: '완결', totalEpisodes: 150, rating: 9 },
      { id: 'uw-2-c-2', title: '너를 만나는 법', author: '정만남', coverGradient: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', genres: ['로맨스', '일상'], platform: '카카오페이지', status: '완결', totalEpisodes: 100, rating: 8 },
      { id: 'uw-2-c-3', title: '여름과 겨울 사이', author: '한계절', coverGradient: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)', genres: ['로맨스', '드라마'], platform: '네이버웹툰', status: '완결', totalEpisodes: 90, rating: 10 },
      { id: 'uw-2-c-4', title: '운명의 붉은 실', author: '박운명', coverGradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', genres: ['로맨스'], platform: '레진코믹스', status: '완결', totalEpisodes: 200, rating: 9 },
    ],
  },
  'user-3': {
    reading: [
      { id: 'uw-3-r-1', title: '강철의 권법', author: '이무협', coverGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', genres: ['무협', '액션'], platform: '네이버웹툰', status: '연재중', totalEpisodes: 300, currentEpisode: 241 },
      { id: 'uw-3-r-2', title: '최강 헌터', author: '강헌터', coverGradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', genres: ['액션', '판타지'], platform: '카카오페이지', status: '연재중', totalEpisodes: 250, currentEpisode: 188 },
      { id: 'uw-3-r-3', title: '던전 제국', author: '오던전', coverGradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', genres: ['판타지', '액션'], platform: '네이버웹툰', status: '연재중', totalEpisodes: 180, currentEpisode: 95 },
    ],
    completed: [
      { id: 'uw-3-c-1', title: '무림의 전설', author: '조무림', coverGradient: 'linear-gradient(135deg, #f5576c 0%, #ff6e7f 100%)', genres: ['무협'], platform: '네이버웹툰', status: '완결', totalEpisodes: 400, rating: 10 },
      { id: 'uw-3-c-2', title: '각성한 자', author: '신각성', coverGradient: 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)', genres: ['액션', '판타지'], platform: '카카오페이지', status: '완결', totalEpisodes: 350, rating: 9 },
      { id: 'uw-3-c-3', title: '용사의 귀환', author: '한용사', coverGradient: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', genres: ['판타지', '액션'], platform: '네이버웹툰', status: '완결', totalEpisodes: 280, rating: 8 },
      { id: 'uw-3-c-4', title: '드래곤 슬레이어', author: '용이야', coverGradient: 'linear-gradient(135deg, #c3cfe2 0%, #f5f7fa 100%)', genres: ['판타지'], platform: '레진코믹스', status: '완결', totalEpisodes: 200, rating: 9 },
      { id: 'uw-3-c-5', title: '검의 신', author: '검신아', coverGradient: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', genres: ['무협', '액션'], platform: '투믹스', status: '완결', totalEpisodes: 500, rating: 10 },
    ],
  },
  'user-5': {
    reading: [
      { id: 'uw-5-r-1', title: '마법사 아카데미', author: '마법사', coverGradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', genres: ['판타지', '학원'], platform: '네이버웹툰', status: '연재중', totalEpisodes: 100, currentEpisode: 67 },
      { id: 'uw-5-r-2', title: '고대 유적의 비밀', author: '고대인', coverGradient: 'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)', genres: ['역사', '판타지'], platform: '카카오페이지', status: '연재중', totalEpisodes: 150, currentEpisode: 44 },
    ],
    completed: [
      { id: 'uw-5-c-1', title: '별의 왕국', author: '별빛작가', coverGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', genres: ['판타지'], platform: '네이버웹툰', status: '완결', totalEpisodes: 200, rating: 9 },
      { id: 'uw-5-c-2', title: '이세계 게임 만렙', author: '게임왕', coverGradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', genres: ['게임', '판타지'], platform: '카카오페이지', status: '완결', totalEpisodes: 180, rating: 8 },
      { id: 'uw-5-c-3', title: '조선 검객', author: '조선검', coverGradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', genres: ['역사', '액션'], platform: '네이버웹툰', status: '완결', totalEpisodes: 120, rating: 9 },
    ],
  },
};
