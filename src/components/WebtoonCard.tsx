'use client';

import React from 'react';
import { Webtoon } from '@/lib/mock-data';
import Badge, { getGenreVariant } from '@/components/ui/Badge';

interface WebtoonCardProps {
  webtoon: Webtoon;
  onClick?: () => void;
}

export default function WebtoonCard({ webtoon, onClick }: WebtoonCardProps) {
  return (
    <div
      className="webtoon-card rounded-2xl overflow-hidden cursor-pointer group"
      onClick={onClick}
    >
      {/* Cover */}
      <div
        className="aspect-[3/4] relative overflow-hidden"
        style={{ background: webtoon.coverGradient }}
      >
        {/* Decorative elements */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-white">
          <div className="w-16 h-16 mb-3 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-center drop-shadow-lg leading-tight">{webtoon.title}</span>
          <span className="text-xs opacity-80 mt-1">{webtoon.author}</span>
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-end">
          <div className="w-full p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex gap-1 flex-wrap justify-center">
              {webtoon.genres.map((genre) => (
                <Badge key={genre} variant={getGenreVariant(genre)} size="sm">
                  {genre}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div className="absolute top-2 right-2">
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
            webtoon.status === '연재중' ? 'bg-green-500/80 text-white' :
            webtoon.status === '완결' ? 'bg-blue-500/80 text-white' :
            'bg-orange-500/80 text-white'
          }`}>
            {webtoon.status}
          </span>
        </div>

        {/* Platform */}
        <div className="absolute top-2 left-2">
          <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-black/40 text-white backdrop-blur-sm">
            {webtoon.platform}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="bg-bg-card border border-t-0 border-border-custom rounded-b-2xl p-3">
        <h3 className="text-sm font-bold text-text-primary truncate">{webtoon.title}</h3>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-xs text-text-muted">{webtoon.readEpisodes}/{webtoon.totalEpisodes}화</span>
          {webtoon.rating && (
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span className="text-xs text-accent-orange font-medium">{webtoon.rating}/10</span>
            </div>
          )}
        </div>
        {/* Progress bar */}
        <div className="mt-2 w-full h-1.5 bg-surface rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-purple to-accent-blue transition-all duration-500"
            style={{ width: `${Math.min((webtoon.readEpisodes / webtoon.totalEpisodes) * 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
