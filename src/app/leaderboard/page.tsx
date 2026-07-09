'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trophy, Medal, Crown } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  score: number;
  result: string;
  playedAt: string;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/game/leaderboard');
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard || []);
        setCurrentUserId(data.currentUserId);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-gray-500">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200';
    if (rank === 3) return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200';
    return 'bg-white border-gray-100';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month}月${day}日 ${hours}:${minutes}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-white/40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-full hover:bg-white/60 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            排行榜
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">🏆</div>
            <p className="text-gray-500">加载中...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">暂无排行</h2>
            <p className="text-gray-500 mb-6">还没有人完成游戏并上榜哦</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-full font-medium hover:shadow-lg transition-shadow"
            >
              去挑战
            </Link>
          </div>
        ) : (
          <>
            {/* Podium - Top 3 */}
            <div className="mb-6">
              <div className="flex items-end justify-center gap-2 mb-4">
                {/* 2nd place */}
                {leaderboard[1] && (
                  <div className="flex flex-col items-center">
                    <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 border-4 border-gray-300 flex items-center justify-center mb-2`}>
                      <span className="text-2xl font-bold text-gray-600">
                        {leaderboard[1].username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700 truncate max-w-[80px]">
                        {leaderboard[1].username}
                      </p>
                      <p className="text-lg font-bold text-gray-600">{leaderboard[1].score}</p>
                    </div>
                    <div className="w-20 h-16 bg-gradient-to-t from-gray-200 to-gray-100 rounded-t-lg mt-2 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-500">2</span>
                    </div>
                  </div>
                )}

                {/* 1st place */}
                {leaderboard[0] && (
                  <div className="flex flex-col items-center -mt-4">
                    <div className="relative">
                      <Crown className="w-8 h-8 text-yellow-500 absolute -top-6 left-1/2 -translate-x-1/2" />
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-100 to-amber-200 border-4 border-yellow-400 flex items-center justify-center mb-2 shadow-lg">
                        <span className="text-3xl font-bold text-amber-700">
                          {leaderboard[0].username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-gray-800 truncate max-w-[96px]">
                        {leaderboard[0].username}
                      </p>
                      <p className="text-xl font-bold text-amber-600">{leaderboard[0].score}</p>
                    </div>
                    <div className="w-24 h-24 bg-gradient-to-t from-yellow-300 to-yellow-100 rounded-t-lg mt-2 flex items-center justify-center shadow-inner">
                      <span className="text-3xl font-bold text-yellow-700">1</span>
                    </div>
                  </div>
                )}

                {/* 3rd place */}
                {leaderboard[2] && (
                  <div className="flex flex-col items-center">
                    <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-amber-50 to-orange-100 border-4 border-amber-300 flex items-center justify-center mb-2`}>
                      <span className="text-2xl font-bold text-amber-600">
                        {leaderboard[2].username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700 truncate max-w-[80px]">
                        {leaderboard[2].username}
                      </p>
                      <p className="text-lg font-bold text-amber-600">{leaderboard[2].score}</p>
                    </div>
                    <div className="w-20 h-12 bg-gradient-to-t from-amber-200 to-amber-100 rounded-t-lg mt-2 flex items-center justify-center">
                      <span className="text-2xl font-bold text-amber-600">3</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Full list */}
            <div className="space-y-2">
              {leaderboard.map((entry) => {
                const isCurrentUser = currentUserId === entry.userId;
                return (
                  <div
                    key={`${entry.userId}-${entry.playedAt}`}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl border transition-all
                      ${isCurrentUser 
                        ? 'bg-gradient-to-r from-rose-50 to-pink-50 border-rose-300 ring-2 ring-rose-200' 
                        : getRankBg(entry.rank)
                      }
                    `}
                  >
                    {/* Rank */}
                    <div className="flex-shrink-0">
                      {getRankIcon(entry.rank)}
                    </div>

                    {/* Avatar */}
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                      ${entry.rank === 1 
                        ? 'bg-gradient-to-br from-yellow-200 to-amber-300 text-amber-700' 
                        : entry.rank === 2 
                        ? 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-600'
                        : entry.rank === 3
                        ? 'bg-gradient-to-br from-amber-100 to-orange-200 text-amber-600'
                        : 'bg-gradient-to-br from-pink-100 to-purple-100 text-purple-600'
                      }
                    `}>
                      <span className="text-sm font-bold">
                        {entry.username.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`font-medium truncate ${isCurrentUser ? 'text-rose-700' : 'text-gray-800'}`}>
                          {entry.username}
                          {isCurrentUser && (
                            <span className="ml-1 text-xs text-rose-500">(我)</span>
                          )}
                        </p>
                        {entry.result === 'win' && (
                          <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded">
                            通关
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {formatDate(entry.playedAt)}
                      </p>
                    </div>

                    {/* Score */}
                    <div className="flex-shrink-0 text-right">
                      <p className={`text-lg font-bold ${
                        entry.rank === 1 ? 'text-amber-600' : 
                        entry.rank === 2 ? 'text-gray-600' :
                        entry.rank === 3 ? 'text-amber-600' :
                        'text-purple-600'
                      }`}>
                        {entry.score}
                      </p>
                      <p className="text-xs text-gray-400">好感度</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer note */}
            <p className="text-center text-xs text-gray-400 mt-6">
              排行榜显示前 20 名最高好感度成绩
            </p>
          </>
        )}
      </div>
    </div>
  );
}
