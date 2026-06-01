import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const titleId = searchParams.get('titleId');
  const no = searchParams.get('no');

  if (!titleId) {
    return NextResponse.json({ error: 'titleId가 필요합니다.' }, { status: 400 });
  }

  try {
    const url = no
      ? `https://comic.naver.com/webtoon/detail?titleId=${titleId}&no=${no}`
      : `https://comic.naver.com/webtoon/list?titleId=${titleId}`;

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'ko-KR,ko;q=0.9',
      },
      next: { revalidate: 3600 }, // 1시간 캐싱
    });

    if (!res.ok) {
      return NextResponse.json({ error: '네이버 웹툰 페이지를 불러올 수 없습니다.' }, { status: 502 });
    }

    const html = await res.text();

    // <title>웹툰제목 - N화 : 네이버 웹툰</title> 형태에서 제목 추출
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    if (!titleMatch) {
      return NextResponse.json({ error: '제목을 찾을 수 없습니다.' }, { status: 404 });
    }

    const rawTitle = titleMatch[1];
    // "환생천마 - 117화 : 네이버 웹툰" → "환생천마"
    const webtoonTitle = rawTitle.split(' - ')[0].split(' : ')[0].trim();

    // og:image에서 썸네일 추출 시도
    const thumbnailMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
    const thumbnail = thumbnailMatch ? thumbnailMatch[1] : null;

    return NextResponse.json({
      title: webtoonTitle,
      titleId,
      episodeNo: no ? parseInt(no, 10) : null,
      thumbnail,
      platform: '네이버웹툰',
    });
  } catch (err) {
    console.error('[naver-webtoon API]', err);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
