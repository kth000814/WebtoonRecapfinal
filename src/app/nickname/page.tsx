'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';

export default function NicknamePage() {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const { setNickname: saveNickname } = useAuth();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('닉네임을 입력해주세요.');
      return;
    }
    if (nickname.length < 2 || nickname.length > 12) {
      setError('닉네임은 2~12자 사이로 입력해주세요.');
      return;
    }
    saveNickname(nickname);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center px-4 relative overflow-hidden">
      <div className="orb orb-purple w-[500px] h-[500px] top-1/4 left-1/4 opacity-10" />
      <div className="orb orb-blue w-[400px] h-[400px] bottom-1/4 right-1/4 opacity-10" />

      <div className="w-full max-w-lg relative z-10 text-center">
        <div className="animate-fade-in-up">
          {/* Animated emoji */}
          <div className="text-6xl mb-6 animate-float">✨</div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary mb-3">
            닉네임을 설정하세요
          </h1>
          <p className="text-text-muted mb-10 text-sm sm:text-base">
            웹툰 리캡에서 사용할 닉네임을 입력해주세요
          </p>
        </div>

        <form onSubmit={handleSubmit} className="animate-scale-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-3 max-w-md mx-auto">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="닉네임 입력 (2~12자)"
                value={nickname}
                onChange={(e) => { setNickname(e.target.value); setError(''); }}
                maxLength={12}
                className="w-full bg-surface border border-border-custom rounded-2xl px-6 py-4 text-lg text-text-primary placeholder-text-muted outline-none transition-all duration-300 input-glow focus:border-accent-purple/60"
              />
              {nickname && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-text-muted">
                  {nickname.length}/12
                </span>
              )}
            </div>
            <Button type="submit" size="lg" className="!rounded-2xl !p-4 aspect-square">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Button>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-400 animate-fade-in-up">{error}</p>
          )}
        </form>

        {/* Tips */}
        <div className="mt-12 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <div className="glass rounded-2xl p-6 max-w-md mx-auto text-left">
            <h3 className="text-sm font-semibold text-text-secondary mb-3 flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              닉네임 팁
            </h3>
            <ul className="space-y-2 text-xs text-text-muted">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-accent-purple" />
                한글, 영문, 숫자 조합 가능
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-accent-blue" />
                나중에 프로필에서 변경 가능
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-accent-pink" />
                다른 사용자에게 보이는 이름입니다
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
