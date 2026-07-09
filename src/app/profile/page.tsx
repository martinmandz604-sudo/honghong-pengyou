'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Trophy, XCircle, Calendar, User } from 'lucide-react';

interface GameRecord {
  id: number;
  scenario: string;
  final_score: number;
  result: 'win' | 'lose';
  played_at: string;
}

interface UserInfo {
  id: number;
  username: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取用户信息
        const meRes = await fetch('/api/auth/me');
        if (!meRes.ok) {
          router.push('/login');
          return;
        }
        const meData = await meRes.json();
        setUser(meData.user);

        // 获取游戏记录
        const recordsRes = await fetch('/api/game/records');
        if (recordsRes.ok) {
          const recordsData = await recordsRes.json();
          setRecords(recordsData.records || []);
        }
      } catch (err) {
        console.error('Failed to fetch profile data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  // 统计
  const totalGames = records.length;
  const winCount = records.filter((r) => r.result === 'win').length;
  const loseCount = totalGames - winCount;
  const winRate = totalGames > 0 ? Math.round((winCount / totalGames) * 100) : 0;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 border-b border-white/50 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-rose-500"
          >
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-sm text-gray-600">
              <User className="h-4 w-4" />
              {user?.username}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-400 hover:text-rose-500"
            >
              退出
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-6">
        {/* 页面标题 */}
        <h1 className="mb-6 text-2xl font-bold text-gray-800">个人中心</h1>

        {/* 统计卡片 */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/80 p-4 text-center shadow-sm backdrop-blur-sm">
            <div className="text-2xl font-bold text-gray-800">{totalGames}</div>
            <div className="text-xs text-gray-500">总场次</div>
          </div>
          <div className="rounded-2xl bg-white/80 p-4 text-center shadow-sm backdrop-blur-sm">
            <div className="text-2xl font-bold text-green-500">{winCount}</div>
            <div className="text-xs text-gray-500">通关</div>
          </div>
          <div className="rounded-2xl bg-white/80 p-4 text-center shadow-sm backdrop-blur-sm">
            <div className="text-2xl font-bold text-rose-400">{winRate}%</div>
            <div className="text-xs text-gray-500">通关率</div>
          </div>
        </div>

        {/* 游戏记录列表 */}
        <div className="rounded-2xl bg-white/80 shadow-sm backdrop-blur-sm">
          <div className="border-b border-gray-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-700">游戏记录</h2>
          </div>

          {records.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <div className="mb-2 text-4xl">🎮</div>
              <p className="text-sm text-gray-400">还没有游戏记录</p>
              <Link
                href="/"
                className="mt-3 inline-block text-sm text-rose-400 hover:text-rose-500"
              >
                去玩一局 →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50/50"
                >
                  {/* 结果图标 */}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      record.result === 'win'
                        ? 'bg-green-50 text-green-500'
                        : 'bg-red-50 text-red-400'
                    }`}
                  >
                    {record.result === 'win' ? (
                      <Trophy className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                  </div>

                  {/* 场景和分数 */}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-gray-800">
                      {record.scenario}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <Calendar className="h-3 w-3" />
                      {new Date(record.played_at).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>

                  {/* 分数 */}
                  <div className="text-right">
                    <div
                      className={`text-sm font-bold ${
                        record.result === 'win' ? 'text-green-500' : 'text-red-400'
                      }`}
                    >
                      {record.final_score}
                    </div>
                    <div className="text-xs text-gray-400">
                      {record.result === 'win' ? '通关' : '失败'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部操作 */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-400 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition-all hover:bg-rose-500 active:scale-[0.98]"
          >
            继续哄人
          </Link>
        </div>
      </div>
    </div>
  );
}
