'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, mockUser } from '@/lib/mock-data';
import { autoUpdateCatalogEpisodes } from '@/lib/admin-webtoons';

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  signup: (email: string, password: string, extra: { age: number; gender: string; privacyAge: boolean; privacyGender: boolean }) => boolean;
  logout: () => void;
  setNickname: (nickname: string) => void;
  setProfileImage: (image: string) => void;
  setPrivacyProfile: (isPublic: boolean) => void;
  setTopGenres: (genres: string[]) => void;
  needsNickname: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needsNickname, setNeedsNickname] = useState(false);

  useEffect(() => {
    // 1. 앱 진입 시 연재 요일이 된 웹툰들 화수 자동 업데이트
    autoUpdateCatalogEpisodes();

    // 2. 로그인 유저 복원
    const savedUser = localStorage.getItem('webtoon-recap-current-user');
    if (savedUser) {
      let parsed = JSON.parse(savedUser);
      setUser(parsed);
      setIsLoggedIn(true);
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    if (email && password) {
      // 1. 이메일+비밀번호 검증
      const credsRaw = localStorage.getItem('webtoon-recap-credentials');
      const creds: Record<string, string> = credsRaw ? JSON.parse(credsRaw) : {};
      if (creds[email] !== password) {
        return false;
      }

      // 2. 사용자 정보 불러오기
      const usersRaw = localStorage.getItem('webtoon-recap-users');
      const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
      const userData = users.find(u => u.email === email);
      if (!userData) {
        return false;
      }

      setUser(userData);
      setIsLoggedIn(true);
      localStorage.setItem('webtoon-recap-current-user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const signup = (email: string, password: string, extra: { age: number; gender: string; privacyAge: boolean; privacyGender: boolean }): boolean => {
    if (email && password) {
      // 중복 이메일 체크
      const usersRaw = localStorage.getItem('webtoon-recap-users');
      const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
      if (users.find(u => u.email === email)) {
        return false; // 이미 존재하는 이메일
      }

      // 비밀번호 저장 (이메일 → 비밀번호 매핑)
      const credsRaw = localStorage.getItem('webtoon-recap-credentials');
      const creds: Record<string, string> = credsRaw ? JSON.parse(credsRaw) : {};
      creds[email] = password;
      localStorage.setItem('webtoon-recap-credentials', JSON.stringify(creds));

      const newUser: User = {
        ...mockUser,
        id: `user-${Date.now()}`,
        email,
        nickname: '',
        followers: 0,
        following: 0,
        completedWorks: 0,
        readingWorks: 0,
        totalEpisodesRead: 0,
        topGenres: [],
        joinDate: new Date().toISOString().split('T')[0],
        age: extra.age,
        gender: extra.gender as User['gender'],
        privacyAge: extra.privacyAge,
        privacyGender: extra.privacyGender,
      };

      users.push(newUser);
      localStorage.setItem('webtoon-recap-users', JSON.stringify(users));

      setUser(newUser);
      setIsLoggedIn(true);
      setNeedsNickname(true);
      localStorage.setItem('webtoon-recap-current-user', JSON.stringify(newUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('webtoon-recap-current-user');
  };

  const updateUserInStorage = (updatedUser: User) => {
    localStorage.setItem('webtoon-recap-current-user', JSON.stringify(updatedUser));
    
    const usersRaw = localStorage.getItem('webtoon-recap-users');
    if (usersRaw) {
      const users: User[] = JSON.parse(usersRaw);
      const idx = users.findIndex(u => u.id === updatedUser.id);
      if (idx !== -1) {
        users[idx] = updatedUser;
        localStorage.setItem('webtoon-recap-users', JSON.stringify(users));
      }
    }
  };

  const setNickname = (nickname: string) => {
    if (user) {
      const updated = { ...user, nickname };
      setUser(updated);
      setNeedsNickname(false);
      updateUserInStorage(updated);
    }
  };

  const setProfileImage = (profileImage: string) => {
    if (user) {
      const updated = { ...user, profileImage };
      setUser(updated);
      updateUserInStorage(updated);
    }
  };

  const setPrivacyProfile = (isPublic: boolean) => {
    if (user) {
      const updated = { ...user, privacyProfile: isPublic };
      setUser(updated);
      updateUserInStorage(updated);
    }
  };

  const setTopGenres = (genres: string[]) => {
    if (user) {
      const updated = { ...user, topGenres: genres };
      setUser(updated);
      updateUserInStorage(updated);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, signup, logout, setNickname, setProfileImage, setPrivacyProfile, setTopGenres, needsNickname }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
