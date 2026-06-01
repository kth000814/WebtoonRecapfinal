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
  '액션', '판타지', '무협', '로맨스', '일상', '드라마',
  '스릴러', '공포', '코미디', 'SF', '스포츠', '학원',
  '역사', '요리', '음악', '게임'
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
  followers: 42,
  following: 38,
  completedWorks: 15,
  readingWorks: 8,
  totalEpisodesRead: 1247,
  topGenres: ['액션', '판타지', '무협'],
  joinDate: '2025-03-15',
};

export const mockViewRecords: ViewRecord[] = Array.from({ length: 20 }, (_, i) => ({
  id: `view-${i + 1}`,
  webtoonId: `webtoon-${(i % 10) + 1}`,
  webtoonTitle: webtoonNames[i % webtoonNames.length],
  episodeNumber: Math.floor(Math.random() * 100) + 1,
  readDate: `2026-05-${String(19 - i).padStart(2, '0')}`,
  platform: PLATFORMS[i % PLATFORMS.length],
}));

export const mockLikeRecords: LikeRecord[] = Array.from({ length: 12 }, (_, i) => ({
  id: `like-${i + 1}`,
  webtoonId: `webtoon-${(i % 10) + 1}`,
  webtoonTitle: webtoonNames[i % webtoonNames.length],
  likedDate: `2026-05-${String(19 - i).padStart(2, '0')}`,
}));

export const mockCommentRecords: CommentRecord[] = Array.from({ length: 8 }, (_, i) => ({
  id: `comment-${i + 1}`,
  webtoonId: `webtoon-${(i % 10) + 1}`,
  webtoonTitle: webtoonNames[i % webtoonNames.length],
  comment: [
    '정말 재미있는 작품이에요! 매주 기다려집니다.',
    '작화가 너무 좋습니다. 추천합니다!',
    '스토리 전개가 흥미진진해요.',
    '캐릭터 매력이 넘칩니다.',
    '최근 전개가 긴장감 넘쳐요!',
    '완결까지 정주행 추천합니다.',
    '그림체가 정말 독특하고 예뻐요.',
    '다음 화가 너무 궁금합니다!'
  ][i],
  commentDate: `2026-05-${String(19 - i).padStart(2, '0')}`,
  likes: Math.floor(Math.random() * 50),
  dislikes: Math.floor(Math.random() * 5),
}));
