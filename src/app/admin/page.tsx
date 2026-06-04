'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  adminLogin, adminLogout, isAdminAuthenticated,
  getAdminCatalog, addAdminWebtoon, updateAdminWebtoon, deleteAdminWebtoon,
  AdminWebtoon, PLATFORMS, GENRES, DAYS,
} from '@/lib/admin-webtoons';

const EMPTY_FORM = {
  title: '', author: '', totalEpisodes: '', platform: '네이버웹툰',
  status: '연재중' as AdminWebtoon['status'], genres: [] as string[], updateDays: [] as string[],
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [catalog, setCatalog] = useState<AdminWebtoon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);

  useEffect(() => {
    const a = isAdminAuthenticated();
    setAuthed(a);
    if (a) setCatalog(getAdminCatalog());
  }, []);

  const refresh = () => setCatalog(getAdminCatalog());

  const handleEpisodeChange = (w: AdminWebtoon, delta: number) => {
    const next = Math.max(1, w.totalEpisodes + delta);
    updateAdminWebtoon(w.id, { totalEpisodes: next });
    refresh();
    setFlashId(w.id);
    setTimeout(() => setFlashId(null), 600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLogin(email, password)) {
      setAuthed(true);
      setCatalog(getAdminCatalog());
      setLoginError('');
    } else {
      setLoginError('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  const handleLogout = () => { adminLogout(); setAuthed(false); };

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setFormError(''); setShowForm(true); };
  const openEdit = (w: AdminWebtoon) => {
    setForm({ title: w.title, author: w.author, totalEpisodes: String(w.totalEpisodes), platform: w.platform, status: w.status, genres: w.genres, updateDays: w.updateDays || [] });
    setEditId(w.id); setFormError(''); setShowForm(true);
  };

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setFormError('제목을 입력해주세요.'); return; }
    if (!form.author.trim()) { setFormError('작가를 입력해주세요.'); return; }
    const ep = parseInt(form.totalEpisodes);
    if (isNaN(ep) || ep < 1) { setFormError('화수는 1 이상의 숫자여야 합니다.'); return; }
    const data = { title: form.title.trim(), author: form.author.trim(), totalEpisodes: ep, platform: form.platform, status: form.status, genres: form.genres, updateDays: form.updateDays };
    if (editId) { updateAdminWebtoon(editId, data); } else { addAdminWebtoon(data); }
    refresh(); setShowForm(false);
  }, [form, editId]);

  const toggleGenre = (g: string) =>
    setForm(f => { const current = f.genres || []; return { ...f, genres: current.includes(g) ? current.filter(x => x !== g) : [...current, g] }; });

  const toggleDay = (d: string) =>
    setForm(f => { const current = f.updateDays || []; return { ...f, updateDays: current.includes(d) ? current.filter(x => x !== d) : [...current, d] }; });

  const statusColor: Record<AdminWebtoon['status'], string> = {
    '연재중': 'bg-accent-green/20 text-accent-green',
    '완결': 'bg-accent-blue/20 text-accent-blue',
    '휴재': 'bg-orange-500/20 text-orange-400',
  };

  // ── 로그인 화면 ──
  if (!authed) return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="glass-strong rounded-3xl overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-accent-purple via-accent-blue to-accent-pink" />
          <div className="p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-accent-purple/20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-purple">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-text-primary">관리자 로그인</h1>
                <p className="text-xs text-text-muted">Developer Only</p>
              </div>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">이메일</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-surface border border-border-custom rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-purple/60 transition-all"
                  placeholder="admin@example.com" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">비밀번호</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-surface border border-border-custom rounded-xl px-4 py-3 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-purple/60 transition-all"
                  placeholder="••••••••" required />
              </div>
              {loginError && <p className="text-xs text-red-400">{loginError}</p>}
              <button type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all active:scale-95 cursor-pointer">
                로그인
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );

  // ── 관리자 패널 ──
  return (
    <div className="min-h-screen bg-bg-primary">
      {/* 헤더 */}
      <header className="sticky top-0 z-40 border-b border-border-custom bg-bg-primary/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-purple">
                <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
            </div>
            <span className="font-bold text-text-primary">웹툰 카탈로그 관리</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-accent-purple/15 text-accent-purple font-medium">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-text-muted hidden sm:block">kth@gmail.com</span>
            <button onClick={handleLogout}
              className="px-3 py-1.5 text-xs rounded-lg bg-surface border border-border-custom text-text-secondary hover:text-text-primary hover:border-red-500/40 transition-all cursor-pointer">
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* 상단 통계 + 추가 버튼 */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-4">
            {(['전체', '연재중', '완결', '휴재'] as const).map((label, i) => {
              const count = i === 0 ? catalog.length : catalog.filter(w => w.status === label).length;
              return (
                <div key={label} className="glass rounded-2xl px-4 py-3 text-center min-w-[70px]">
                  <p className="text-xl font-bold text-text-primary">{count}</p>
                  <p className="text-xs text-text-muted mt-0.5">{label}</p>
                </div>
              );
            })}
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all active:scale-95 cursor-pointer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            웹툰 추가
          </button>
        </div>

        {/* 테이블 */}
        {catalog.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 glass rounded-3xl">
            <div className="w-16 h-16 rounded-2xl bg-accent-purple/10 flex items-center justify-center mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent-purple">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                <line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </div>
            <p className="text-text-primary font-semibold mb-1">등록된 웹툰이 없습니다</p>
            <p className="text-sm text-text-muted mb-5">위 버튼을 눌러 첫 웹툰을 추가해보세요</p>
          </div>
        ) : (
          <div className="glass rounded-3xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-custom">
                  {['제목', '작가', '화수', '연재상황', '플랫폼', '연재 요일', '장르', '관리'].map(h => (
                    <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {catalog.map((w, i) => (
                  <tr key={w.id} className={`border-b border-border-custom/50 hover:bg-surface/50 transition-colors ${i === catalog.length - 1 ? 'border-b-0' : ''}`}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ background: w.coverGradient }} />
                        <span className="font-semibold text-sm text-text-primary">{w.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-text-secondary">{w.author}</td>
                    <td className="px-4 py-3.5">
                      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all duration-300 ${flashId === w.id ? 'border-accent-green/60 bg-accent-green/10' : 'border-border-custom bg-surface'}`}>
                        <button
                          onClick={() => handleEpisodeChange(w, -1)}
                          disabled={w.totalEpisodes <= 1}
                          className="w-5 h-5 rounded flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-light transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="1화 감소"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                        <span className={`text-sm font-bold min-w-[2.5rem] text-center transition-colors duration-300 ${flashId === w.id ? 'text-accent-green' : 'text-text-primary'}`}>
                          {w.totalEpisodes}화
                        </span>
                        <button
                          onClick={() => handleEpisodeChange(w, 1)}
                          className="w-5 h-5 rounded flex items-center justify-center text-text-muted hover:text-accent-green hover:bg-accent-green/10 transition-colors cursor-pointer"
                          title="1화 추가"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${statusColor[w.status]}`}>{w.status}</span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-text-muted">{w.platform}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {(w.updateDays && w.updateDays.length > 0) ? w.updateDays.map(d => (
                          <span key={d} className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-accent-blue/15 text-accent-blue">{d}</span>
                        )) : <span className="text-xs text-text-muted">-</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {w.genres.slice(0, 2).map(g => (
                          <span key={g} className="px-1.5 py-0.5 text-xs rounded bg-surface-light text-text-muted">{g}</span>
                        ))}
                        {w.genres.length > 2 && <span className="text-xs text-text-muted">+{w.genres.length - 2}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-1.5">
                        <button onClick={() => openEdit(w)}
                          className="px-2.5 py-1.5 text-xs rounded-lg bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20 transition-colors cursor-pointer">
                          수정
                        </button>
                        <button onClick={() => setDeleteConfirm(w.id)}
                          className="px-2.5 py-1.5 text-xs rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer">
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* 추가/수정 폼 모달 */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <div className="relative w-full max-w-lg glass-strong rounded-3xl overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="h-1 w-full bg-gradient-to-r from-accent-purple via-accent-blue to-accent-pink" />
            <div className="p-7 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-text-primary">{editId ? '웹툰 수정' : '새 웹툰 추가'}</h2>
                <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-surface flex items-center justify-center text-text-muted hover:text-text-primary transition-colors cursor-pointer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">제목 *</label>
                    <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      className="w-full bg-surface border border-border-custom rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent-purple/60 transition-all"
                      placeholder="웹툰 제목" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">작가 *</label>
                    <input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
                      className="w-full bg-surface border border-border-custom rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent-purple/60 transition-all"
                      placeholder="작가명" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">화수 *</label>
                    <input type="number" min="1" value={form.totalEpisodes} onChange={e => setForm(f => ({ ...f, totalEpisodes: e.target.value }))}
                      className="w-full bg-surface border border-border-custom rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent-purple/60 transition-all"
                      placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">연재상황</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as AdminWebtoon['status'] }))}
                      className="w-full bg-surface border border-border-custom rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent-purple/60 transition-all cursor-pointer">
                      <option value="연재중">연재중</option>
                      <option value="완결">완결</option>
                      <option value="휴재">휴재</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1.5">플랫폼</label>
                    <select value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}
                      className="w-full bg-surface border border-border-custom rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent-purple/60 transition-all cursor-pointer">
                      {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                {/* 장르 */}
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-2">장르</label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map(g => (
                      <button type="button" key={g} onClick={() => toggleGenre(g)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${(form.genres || []).includes(g) ? 'bg-accent-purple/20 border-accent-purple/50 text-accent-purple' : 'bg-surface border-border-custom text-text-muted hover:border-accent-purple/30'}`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                {/* 연재 요일 */}
                <div>
                  <label className="block text-xs font-medium text-text-secondary mb-2">연재 요일</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map(d => (
                      <button type="button" key={d} onClick={() => toggleDay(d)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${(form.updateDays || []).includes(d) ? 'bg-accent-blue/20 border-accent-blue/50 text-accent-blue' : 'bg-surface border-border-custom text-text-muted hover:border-accent-blue/30'}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                {formError && <p className="text-xs text-red-400">{formError}</p>}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)}
                    className="flex-1 py-2.5 rounded-xl bg-surface border border-border-custom text-sm text-text-secondary hover:text-text-primary transition-all cursor-pointer">
                    취소
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white text-sm font-semibold hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all active:scale-95 cursor-pointer">
                    {editId ? '저장' : '추가'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 삭제 확인 모달 */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
          <div className="relative glass-strong rounded-2xl p-6 w-full max-w-sm animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 flex items-center justify-center mx-auto mb-4">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-400">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
              </svg>
            </div>
            <h3 className="text-center font-bold text-text-primary mb-1">웹툰을 삭제할까요?</h3>
            <p className="text-center text-sm text-text-muted mb-5">이 작업은 되돌릴 수 없습니다.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface border border-border-custom text-sm text-text-secondary cursor-pointer hover:text-text-primary transition-colors">
                취소
              </button>
              <button onClick={() => { deleteAdminWebtoon(deleteConfirm); refresh(); setDeleteConfirm(null); }}
                className="flex-1 py-2.5 rounded-xl bg-red-500/80 text-white text-sm font-semibold hover:bg-red-500 transition-all cursor-pointer active:scale-95">
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
