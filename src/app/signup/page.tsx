'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

type Gender = 'male' | 'female' | 'other' | '';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [privacyAge, setPrivacyAge] = useState(true);
  const [privacyGender, setPrivacyGender] = useState(true);
  const [error, setError] = useState('');

  const { signup } = useAuth();
  const router = useRouter();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || !confirmPassword || !age || !gender) {
      setError('모든 필드를 입력해주세요.');
      return;
    }
    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      setError('올바른 나이를 입력해주세요.');
      return;
    }

    const success = signup(email, password, {
      age: ageNum,
      gender,
      privacyAge,
      privacyGender,
    });

    if (success) {
      router.push('/nickname');
    } else {
      setError('회원가입에 실패했습니다.');
    }
  };

  const genderOptions: { value: Gender; label: string; icon: string }[] = [
    { value: 'male', label: '남성', icon: '♂' },
    { value: 'female', label: '여성', icon: '♀' },
    { value: 'other', label: '기타', icon: '◎' },
  ];

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center px-4 relative overflow-hidden">
      <div className="orb orb-purple w-[400px] h-[400px] -top-32 -right-32" />
      <div className="orb orb-blue w-[350px] h-[350px] bottom-10 -left-20" />
      <div className="orb orb-pink w-[200px] h-[200px] top-1/2 left-1/4" />

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-accent-pink to-accent-purple flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(236,72,153,0.3)] animate-float">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold gradient-text-accent mb-1">회원가입</h1>
          <p className="text-text-muted text-sm">웹툰 리캡의 새 멤버가 되어보세요</p>
        </div>

        <div className="glass-strong rounded-3xl p-8 animate-scale-in" style={{ animationDelay: '0.2s' }}>
          <form onSubmit={handleSignup} className="space-y-6">

            {/* 계정 정보 */}
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">계정 정보</p>
              <div className="space-y-4">
                <Input
                  label="이메일"
                  type="email"
                  placeholder="webtoon@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  }
                />
                <Input
                  label="비밀번호"
                  type="password"
                  placeholder="6자 이상 입력하세요"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  }
                />
                <Input
                  label="비밀번호 확인"
                  type="password"
                  placeholder="비밀번호를 다시 입력하세요"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  }
                />
              </div>
            </div>

            {/* 구분선 */}
            <div className="border-t border-border-custom/50" />

            {/* 개인 정보 */}
            <div>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-4">개인 정보</p>
              <div className="space-y-5">

                {/* 나이 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-text-secondary">나이 *</label>
                    {/* 공개 여부 토글 */}
                    <button
                      type="button"
                      onClick={() => setPrivacyAge(!privacyAge)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                        privacyAge
                          ? 'bg-accent-green/15 border-accent-green/30 text-accent-green'
                          : 'bg-surface border-border-custom text-text-muted'
                      }`}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        {privacyAge
                          ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                          : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                        }
                      </svg>
                      {privacyAge ? '공개' : '비공개'}
                    </button>
                  </div>
                  <Input
                    type="number"
                    placeholder="나이를 입력하세요"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                      </svg>
                    }
                  />
                </div>

                {/* 성별 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-text-secondary">성별 *</label>
                    <button
                      type="button"
                      onClick={() => setPrivacyGender(!privacyGender)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                        privacyGender
                          ? 'bg-accent-green/15 border-accent-green/30 text-accent-green'
                          : 'bg-surface border-border-custom text-text-muted'
                      }`}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        {privacyGender
                          ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                          : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                        }
                      </svg>
                      {privacyGender ? '공개' : '비공개'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {genderOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGender(opt.value)}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer ${
                          gender === opt.value
                            ? 'bg-accent-purple/20 border-accent-purple/60 text-accent-purple shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                            : 'bg-surface border-border-custom text-text-muted hover:border-accent-purple/30 hover:text-text-secondary'
                        }`}
                      >
                        <span className="text-lg leading-none">{opt.icon}</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 공개 여부 안내 */}
            <div className="px-4 py-3 rounded-xl bg-accent-blue/5 border border-accent-blue/15">
              <p className="text-xs text-text-muted flex items-start gap-2">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 mt-0.5 text-accent-blue">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                나이와 성별의 공개 여부는 가입 후 프로필에서도 변경할 수 있습니다.
                비공개로 설정하면 다른 사용자에게 표시되지 않습니다.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button type="submit" fullWidth size="lg">
              가입하기
            </Button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-sm text-text-muted">이미 계정이 있으신가요? </span>
            <Link href="/login" className="text-sm text-accent-purple hover:text-accent-blue transition-colors font-medium">
              로그인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
