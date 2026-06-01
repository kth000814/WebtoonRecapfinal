'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    const success = login(email, password);
    if (success) {
      router.push('/dashboard');
    } else {
      setError('로그인에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-purple w-[400px] h-[400px] -top-32 -left-32" />
      <div className="orb orb-blue w-[300px] h-[300px] bottom-20 -right-20" />
      <div className="orb orb-pink w-[200px] h-[200px] top-1/3 right-1/4" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-10 animate-fade-in-up">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center mb-5 shadow-[0_0_40px_rgba(139,92,246,0.3)] animate-float">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8M8 11h6" />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold gradient-text mb-2">로그인</h1>
          <p className="text-text-muted text-sm">웹툰 리캡에 오신 것을 환영합니다</p>
        </div>

        {/* Login Card */}
        <div className="glass-strong rounded-3xl p-8 animate-scale-in" style={{ animationDelay: '0.2s' }}>
          <form onSubmit={handleLogin} className="space-y-7">
            <Input
              label="이메일"
              type="email"
              placeholder="webtoon@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              }
            />
            <Input
              label="비밀번호"
              type="password"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              }
            />

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button type="submit" fullWidth size="lg">
              로그인
            </Button>
          </form>

          <div className="mt-8 space-y-4">
            <Link href="/signup">
              <Button variant="outline" fullWidth>
                회원가입
              </Button>
            </Link>
          </div>

          {/* Quick links */}
          <div className="flex items-center justify-center gap-4 mt-8 pt-6 border-t border-border-custom/30">
            <button className="text-xs text-text-muted hover:text-accent-purple transition-colors cursor-pointer">
              ID 찾기
            </button>
            <span className="text-border-custom">|</span>
            <button className="text-xs text-text-muted hover:text-accent-purple transition-colors cursor-pointer">
              비밀번호 찾기
            </button>
          </div>
        </div>

        {/* Demo hint */}
        <p className="text-center text-xs text-text-muted mt-6 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          💡 아무 이메일/비밀번호로 로그인할 수 있습니다 (데모)
        </p>
      </div>
    </div>
  );
}
