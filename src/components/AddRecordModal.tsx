'use client';

import React, { useState, useCallback } from 'react';
import Button from '@/components/ui/Button';
import { parseNaverWebtoonUrl, addReadingRecord, ReadingRecord } from '@/lib/reading-history';

interface AddRecordModalProps {
  onClose: () => void;
  onAdded: (record: ReadingRecord) => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function AddRecordModal({ onClose, onAdded }: AddRecordModalProps) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<{ title: string; episodeNo: number } | null>(null);

  const parsed = parseNaverWebtoonUrl(url);
  const isValidUrl = parsed !== null;

  const handleSubmit = useCallback(async () => {
    if (!parsed) return;

    setStatus('loading');
    setErrorMsg('');
    setPreview(null);

    try {
      const res = await fetch(
        `/api/naver-webtoon?titleId=${parsed.titleId}&no=${parsed.no}`
      );
      const data = await res.json();

      if (!res.ok || !data.title) {
        throw new Error(data.error || '웹툰 정보를 가져올 수 없습니다.');
      }

      setPreview({ title: data.title, episodeNo: parsed.no });

      const record = addReadingRecord({
        titleId: parsed.titleId,
        title: data.title,
        episodeNo: parsed.no,
        thumbnail: data.thumbnail ?? null,
        platform: '네이버웹툰',
        url: url.trim(),
      });

      setStatus('success');
      setTimeout(() => {
        onAdded(record);
        onClose();
      }, 1000);
    } catch (err: unknown) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    }
  }, [parsed, url, onAdded, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isValidUrl && status === 'idle') {
      handleSubmit();
    }
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      {/* Modal */}
      <div
        className="relative w-full max-w-md glass-strong rounded-3xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header gradient bar */}
        <div className="h-1 w-full bg-gradient-to-r from-accent-purple via-accent-blue to-accent-pink" />

        <div className="p-7">
          {/* Title */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-text-primary">읽기 기록 추가</h2>
              <p className="text-sm text-text-muted mt-1">네이버 웹툰 URL을 붙여넣어 주세요</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-surface flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-light transition-all cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* URL Input */}
          <div className="mb-5">
            <div className="relative">
              {/* Naver icon */}
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded bg-[#03C75A] flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-xs leading-none">N</span>
              </div>
              <input
                autoFocus
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setStatus('idle');
                  setErrorMsg('');
                  setPreview(null);
                }}
                placeholder="https://comic.naver.com/webtoon/detail?titleId=..."
                className={`w-full bg-surface border rounded-xl py-3 pr-4 text-text-primary placeholder-text-muted outline-none transition-all duration-300 text-sm
                  ${url && !isValidUrl ? 'border-red-500/50 focus:border-red-500/70' : ''}
                  ${isValidUrl ? 'border-accent-green/60 focus:border-accent-green' : 'border-border-custom focus:border-accent-purple/60'}
                `}
                style={{ paddingLeft: '3rem' }}
              />
              {/* Valid indicator */}
              {isValidUrl && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-accent-green">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
              )}
            </div>

            {/* URL hints */}
            {url && !isValidUrl && (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                네이버 웹툰(comic.naver.com) URL만 지원합니다
              </p>
            )}

            {/* Parsed preview */}
            {isValidUrl && parsed && status === 'idle' && (
              <div className="mt-2 px-3 py-2 rounded-lg bg-accent-purple/10 border border-accent-purple/20 flex items-center gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-purple flex-shrink-0">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <p className="text-xs text-accent-purple">
                  작품 ID <span className="font-bold">{parsed.titleId}</span>의 <span className="font-bold">{parsed.no}화</span> 감지됨
                </p>
              </div>
            )}
          </div>

          {/* Status states */}
          {status === 'loading' && (
            <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-surface border border-border-custom">
              <div className="w-5 h-5 border-2 border-accent-purple border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-text-primary">웹툰 정보 불러오는 중...</p>
                <p className="text-xs text-text-muted">네이버에서 제목을 확인하고 있습니다</p>
              </div>
            </div>
          )}

          {status === 'success' && preview && (
            <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-accent-green/10 border border-accent-green/30">
              <div className="w-8 h-8 rounded-full bg-accent-green/20 flex items-center justify-center flex-shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent-green">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-text-primary">{preview.title}</p>
                <p className="text-xs text-text-muted">{preview.episodeNo}화 기록 저장 완료!</p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30">
              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-400">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-red-400">{errorMsg}</p>
                <button
                  onClick={() => { setStatus('idle'); setErrorMsg(''); }}
                  className="text-xs text-text-muted hover:text-text-primary cursor-pointer underline"
                >
                  다시 시도
                </button>
              </div>
            </div>
          )}

          {/* Example hint */}
          {status === 'idle' && !url && (
            <div className="mb-5 p-3 rounded-xl bg-surface border border-border-custom">
              <p className="text-xs text-text-muted mb-2 font-medium">예시 URL</p>
              <button
                onClick={() => setUrl('https://comic.naver.com/webtoon/detail?titleId=822657&no=117&week=mon')}
                className="text-xs text-accent-blue hover:text-accent-purple transition-colors cursor-pointer font-mono break-all text-left"
              >
                comic.naver.com/webtoon/detail?titleId=822657&no=117
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="secondary" size="sm" onClick={onClose} className="flex-1">
              취소
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSubmit}
              disabled={!isValidUrl || status === 'loading' || status === 'success'}
              className="flex-1"
            >
              {status === 'loading' ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  확인 중...
                </>
              ) : status === 'success' ? (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  저장됨
                </>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  기록 추가
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
