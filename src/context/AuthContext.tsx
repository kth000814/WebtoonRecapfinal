'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, mockUser } from '@/lib/mock-data';

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  signup: (email: string, password: string, extra: { age: number; gender: string; privacyAge: boolean; privacyGender: boolean }) => boolean;
  logout: () => void;
  setNickname: (nickname: string) => void;
  setProfileImage: (image: string) => void;
  setPrivacyProfile: (isPublic: boolean) => void;
  needsNickname: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [needsNickname, setNeedsNickname] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('webtoon-recap-user');
    if (savedUser) {
      let parsed = JSON.parse(savedUser);
      // 이전 예시 통계 수치가 남아 있는 경우(팔로워 42 또는 웹툰러버 닉네임) 초기화
      if (parsed.followers === 42 || parsed.nickname === '웹툰러버') {
        parsed = {
          ...parsed,
          followers: 0,
          following: 0,
          completedWorks: 0,
          readingWorks: 0,
          totalEpisodesRead: 0,
          topGenres: [],
        };
        localStorage.setItem('webtoon-recap-user', JSON.stringify(parsed));
        // 최근 읽은 기록도 함께 초기화
        localStorage.removeItem('webtoon_reading_history');
      }
      setUser(parsed);
      setIsLoggedIn(true);
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    if (email && password) {
      const savedUser = localStorage.getItem('webtoon-recap-user');
      const userData = savedUser ? JSON.parse(savedUser) : { ...mockUser, email };
      setUser(userData);
      setIsLoggedIn(true);
      localStorage.setItem('webtoon-recap-user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const signup = (email: string, password: string, extra: { age: number; gender: string; privacyAge: boolean; privacyGender: boolean }): boolean => {
    if (email && password) {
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
      setUser(newUser);
      setIsLoggedIn(true);
      setNeedsNickname(true);
      localStorage.setItem('webtoon-recap-user', JSON.stringify(newUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('webtoon-recap-user');
  };

  const setNickname = (nickname: string) => {
    if (user) {
      const updated = { ...user, nickname };
      setUser(updated);
      setNeedsNickname(false);
      localStorage.setItem('webtoon-recap-user', JSON.stringify(updated));
    }
  };

  const setProfileImage = (profileImage: string) => {
    if (user) {
      const updated = { ...user, profileImage };
      setUser(updated);
      localStorage.setItem('webtoon-recap-user', JSON.stringify(updated));
    }
  };

  const setPrivacyProfile = (isPublic: boolean) => {
    if (user) {
      const updated = { ...user, privacyProfile: isPublic };
      setUser(updated);
      localStorage.setItem('webtoon-recap-user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, signup, logout, setNickname, setProfileImage, setPrivacyProfile, needsNickname }}>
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
