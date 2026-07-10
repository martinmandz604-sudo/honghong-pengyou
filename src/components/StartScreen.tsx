'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import { SCENARIOS, VOICE_CONFIG, getVoiceOptions } from '@/types/game';
import type { Gender, VoiceType } from '@/types/game';
import { Heart, BookOpen, Trophy, LogOut, User } from 'lucide-react';

interface AuthUser {
  id: number;
  username: string;
}

export default function StartScreen() {
  const router = useRouter();
  const { gameState, setGender, setScenario, setVoiceType, startGame } =
    useGame();
  const { gender, scenario, voiceType } = gameState;

  const voiceOptions = gender ? getVoiceOptions(gender) : [];

  const canStart = gender && scenario && voiceType;

  // 用户登录状态
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('not logged in');
      })
      .then((data) => {
        if (data.success) setUser(data.user);
      })
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white/80 p-8 shadow-xl backdrop-blur-sm">
        {/* 标题 + 用户信息 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 fill-rose-400 text-rose-400" />
              <h1 className="text-2xl font-bold text-purple-600">哄哄模拟器</h1>
            </div>
            {authLoading ? (
              <div className="w-16 h-8 bg-white/50 rounded-full animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 bg-white/80 rounded-full px-3 py-1.5 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center">
                    <User className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 max-w-[60px] truncate">{user.username}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center w-7 h-7 rounded-full bg-white/80 shadow-sm text-gray-400 hover:text-rose-500 transition-colors"
                  title="退出登录"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 bg-white/80 shadow-sm hover:bg-white transition-all"
                >
                  登录
                </Link>
                <Link
                  href="/register"
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-pink-400 to-rose-500 shadow-sm hover:shadow-md transition-all"
                >
                  注册
                </Link>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 text-center">
            AI 扮演生气的对象，你能在 10 轮内把 TA 哄好吗？
          </p>
        </div>

        {/* 选择性别 */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            选择对方的性别
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setGender('female');
                // 重置语音选择
                if (voiceType && VOICE_CONFIG[voiceType]?.gender !== 'female') {
                  setVoiceType('' as VoiceType);
                }
              }}
              className={`rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all ${
                gender === 'female'
                  ? 'border-rose-400 bg-rose-50 text-rose-600'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-rose-200'
              }`}
            >
              👩 女朋友
            </button>
            <button
              onClick={() => {
                setGender('male');
                if (voiceType && VOICE_CONFIG[voiceType]?.gender !== 'male') {
                  setVoiceType('' as VoiceType);
                }
              }}
              className={`rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all ${
                gender === 'male'
                  ? 'border-blue-400 bg-blue-50 text-blue-600'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-blue-200'
              }`}
            >
              👨 男朋友
            </button>
          </div>
        </div>

        {/* 选择场景 */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            惹 TA 生气的场景
          </label>
          <div className="space-y-2">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenario(s.id)}
                className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm transition-all ${
                  scenario?.id === s.id
                    ? 'border-rose-400 bg-rose-50 text-rose-600'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-rose-200'
                }`}
              >
                <span className="font-medium">{s.title}</span>
                <span className="ml-2 text-xs text-gray-400">
                  {s.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 选择语音 */}
        {gender && (
          <div className="mb-8">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              TA 的声音
            </label>
            <div className="grid grid-cols-2 gap-2">
              {voiceOptions.map((vt) => (
                <button
                  key={vt}
                  onClick={() => setVoiceType(vt)}
                  className={`rounded-xl border-2 px-3 py-2 text-sm transition-all ${
                    voiceType === vt
                      ? 'border-rose-400 bg-rose-50 text-rose-600'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-rose-200'
                  }`}
                >
                  🎤 {VOICE_CONFIG[vt].label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 开始按钮 */}
        <button
          onClick={startGame}
          disabled={!canStart}
          className={`w-full rounded-xl py-4 text-lg font-bold transition-all ${
            canStart
              ? 'bg-rose-400 text-white shadow-lg shadow-rose-200 hover:bg-rose-500 active:scale-[0.98]'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          开始哄 TA！
        </button>

        {/* 恋爱攻略入口 */}
        <Link
          href="/blog"
          className="mt-4 flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-rose-200 bg-white/50 py-3 text-sm font-medium text-rose-500 transition-all hover:bg-rose-50 hover:border-rose-300"
        >
          <BookOpen className="w-4 h-4" />
          恋爱攻略 · 哄人技巧
        </Link>

        {/* 排行榜入口 */}
        <Link
          href="/leaderboard"
          className="mt-3 flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-amber-200 bg-white/50 py-3 text-sm font-medium text-amber-500 transition-all hover:bg-amber-50 hover:border-amber-300"
        >
          <Trophy className="w-4 h-4" />
          排行榜 · 哄人高手
        </Link>
      </div>
    </div>
  );
}
