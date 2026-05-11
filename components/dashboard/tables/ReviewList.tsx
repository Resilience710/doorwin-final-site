/** Review list with sentiment indicators */
'use client';

import { useState } from 'react';
import { Star, Apple, Smartphone, MessageSquare, ThumbsUp, ThumbsDown, Minus } from 'lucide-react';
import type { Review } from '@/types/analytics';

interface ReviewListProps {
  reviews: Review[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  const [filter, setFilter] = useState<number | null>(null);
  const [platformFilter, setPlatformFilter] = useState<string>('all');

  const filtered = reviews.filter((r) => {
    if (filter && r.rating !== filter) return false;
    if (platformFilter !== 'all' && r.platform !== platformFilter) return false;
    return true;
  });

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Son Yorumlar</h3>
        <div className="flex items-center gap-2">
          {/* Star filter */}
          <div className="flex gap-1">
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(filter === s ? null : s)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  filter === s ? 'bg-[#FF6B2C] text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {s}★
              </button>
            ))}
          </div>
          {/* Platform filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400"
          >
            <option value="all">Tümü</option>
            <option value="ios">iOS</option>
            <option value="android">Android</option>
          </select>
        </div>
      </div>

      <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-[600px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-gray-400">Seçili filtrelere uygun yorum bulunamadı.</div>
        ) : (
          filtered.map((review) => (
            <div key={review.id} className="px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={14}
                          fill={s <= review.rating ? '#FBBF24' : 'none'}
                          stroke={s <= review.rating ? '#FBBF24' : '#D1D5DB'}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{review.author}</span>
                    {review.platform === 'ios' ? (
                      <Apple size={12} className="text-gray-400" />
                    ) : (
                      <Smartphone size={12} className="text-gray-400" />
                    )}
                    <SentimentBadge sentiment={review.sentiment} />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-0.5">{review.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{review.body}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-gray-400">
                      {new Date(review.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="text-xs text-gray-400">{review.country}</span>
                    {review.replied && (
                      <span className="text-xs text-emerald-500 flex items-center gap-1">
                        <MessageSquare size={10} /> Yanıtlandı
                      </span>
                    )}
                  </div>
                </div>
                <button className="shrink-0 p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-[#FF6B2C] transition-colors" title="Reply">
                  <MessageSquare size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SentimentBadge({ sentiment }: { sentiment: string }) {
  const config = {
    positive: { icon: <ThumbsUp size={10} />, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
    neutral: { icon: <Minus size={10} />, color: 'text-gray-500 bg-gray-100 dark:bg-gray-800' },
    negative: { icon: <ThumbsDown size={10} />, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
  }[sentiment] ?? { icon: <Minus size={10} />, color: 'text-gray-500 bg-gray-100' };

  return (
    <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${config.color}`}>
      {config.icon} {sentiment}
    </span>
  );
}
