'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useGame } from '@/context/GameContext';
import { useToast } from '@/components/ToastProvider';
import { Heart, RotateCcw, Share2, LogIn } from 'lucide-react';
import Link from 'next/link';

// 撒花动画粒子
function ConfettiParticle({
  delay,
  colorIdx,
  left,
  duration,
}: {
  delay: number;
  colorIdx: number;
  left: number;
  duration: number;
}) {
  const colors = [
    'bg-rose-400',
    'bg-pink-300',
    'bg-purple-400',
    'bg-yellow-300',
    'bg-blue-300',
    'bg-green-300',
  ];
  const color = colors[colorIdx % colors.length];

  return (
    <div
      className={`absolute top-0 h-3 w-3 rounded-sm ${color}`}
      style={{
        left: `${left}%`,
        animation: `confettiFall ${duration}s ${delay}s ease-in forwards`,
      }}
    />
  );
}

// 心碎粒子
function HeartbreakParticle({
  delay,
  left,
  duration,
}: {
  delay: number;
  left: number;
  duration: number;
}) {
  return (
    <div
      className="absolute top-0 text-xl"
      style={{
        left: `${left}%`,
        animation: `confettiFall ${duration}s ${delay}s ease-in forwards`,
      }}
    >
      💔
    </div>
  );
}

// 生成粒子数据（不在渲染中调用 Math.random）
function generateConfettiData(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    delay: (i * 7 + 3) % 10 * 0.1,
    colorIdx: i % 6,
    left: ((i * 37 + 13) % 100),
    duration: 2 + ((i * 17 + 5) % 20) * 0.1,
  }));
}

function generateHeartbreakData(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    delay: (i * 11 + 7) % 10 * 0.1,
    left: ((i * 43 + 17) % 100),
    duration: 2 + ((i * 23 + 3) % 20) * 0.1,
  }));
}

export default function GameOverScreen() {
  const { gameState, resetGame } = useGame();
  const { showToast } = useToast();
  const { won, gender, messages, scenario, affection } = gameState;
  const [showConfetti, setShowConfetti] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const savedRef = useRef(false);

  // 使用 useMemo 避免在渲染中直接调用 Math.random
  const confettiParticles = useMemo(() => generateConfettiData(40), []);
  const heartbreakParticles = useMemo(() => generateHeartbreakData(20), []);

  // 播放最后一条消息的语音
  const lastPartnerMsg = [...messages].reverse().find((m) => m.role === 'partner');

  // 保存游戏记录
  useEffect(() => {
    setShowConfetti(true);

    // 自动播放最后语音
    if (lastPartnerMsg?.audioUri) {
      const audio = new Audio(lastPartnerMsg.audioUri);
      audio.play().catch(() => {});
      audioRef.current = audio;
    }

    // 自动保存游戏记录（只保存一次）
    const saveRecord = async () => {
      if (savedRef.current) return;
      savedRef.current = true;
      setIsSaving(true);

      try {
        // 先检查登录状态
        const meRes = await fetch('/api/auth/me');
        if (!meRes.ok) {
          // 未登录，提示登录
          showToast('登录后可保存你的游戏记录', 'info');
          setIsSaving(false);
          return;
        }

        // 已登录，保存记录
        const res = await fetch('/api/game/records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenario: scenario?.title || '未知场景',
            final_score: affection,
            result: won ? 'win' : 'lose',
          }),
        });

        if (res.ok) {
          showToast('您的游戏记录已经保存', 'success');
        } else {
          showToast('记录保存失败', 'error');
        }
      } catch {
        showToast('记录保存失败', 'error');
      } finally {
        setIsSaving(false);
      }
    };

    saveRecord();

    return () => {
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        showToast('链接已复制！快发给朋友试试吧~', 'success');
      }).catch(() => {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('链接已复制！快发给朋友试试吧~', 'success');
      });
    }
  };

  const pronoun = gender === 'female' ? '她' : '他';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
      {/* 动画粒子 */}
      {showConfetti && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {won
            ? confettiParticles.map((p) => (
                <ConfettiParticle
                  key={p.id}
                  delay={p.delay}
                  colorIdx={p.colorIdx}
                  left={p.left}
                  duration={p.duration}
                />
              ))
            : heartbreakParticles.map((p) => (
                <HeartbreakParticle
                  key={p.id}
                  delay={p.delay}
                  left={p.left}
                  duration={p.duration}
                />
              ))}
        </div>
      )}

      <div className="w-full max-w-md rounded-3xl bg-white/80 p-8 text-center shadow-xl backdrop-blur-sm animate-in zoom-in-95 duration-500">
        {/* 图标 */}
        <div className="mb-6">
          {won ? (
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-rose-50">
              <Heart className="h-14 w-14 fill-rose-400 text-rose-400 animate-pulse" />
            </div>
          ) : (
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-50">
              <Heart className="h-14 w-14 text-gray-300" />
            </div>
          )}
        </div>

        {/* 标题 */}
        <h2 className="mb-2 text-2xl font-bold text-gray-800">
          {won ? '哄好了！' : `${pronoun}更生气了...`}
        </h2>
        <p className="mb-2 text-sm text-gray-500">
          {won
            ? '你成功把 TA 哄好了，TA 原谅你了~'
            : `没能把 ${pronoun} 哄好，${pronoun}决定不理你了...`}
        </p>

        {/* 分数展示 */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-1.5 text-sm">
          <span className="text-gray-500">最终好感度</span>
          <span className={`font-bold ${won ? 'text-green-500' : 'text-red-400'}`}>
            {affection}
          </span>
        </div>

        {/* 结束对话 */}
        {lastPartnerMsg && (
          <div className="mb-6 rounded-2xl bg-rose-50 px-4 py-3 text-sm leading-relaxed text-gray-700">
            {lastPartnerMsg.content}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="space-y-3">
          <button
            onClick={resetGame}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-400 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 transition-all hover:bg-rose-500 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            {won ? '再玩一次' : '再试一次'}
          </button>
          <button
            onClick={handleShare}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-white py-3 text-sm font-medium text-gray-600 transition-all hover:border-rose-300 hover:text-rose-500"
          >
            <Share2 className="h-4 w-4" />
            分享给朋友试试
          </button>
          <Link
            href="/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-transparent py-3 text-sm font-medium text-gray-400 transition-all hover:border-rose-300 hover:text-rose-400"
          >
            <LogIn className="h-4 w-4" />
            登录保存记录
          </Link>
        </div>

        {/* 保存状态提示 */}
        {isSaving && (
          <p className="mt-3 text-xs text-gray-400">正在保存记录...</p>
        )}
      </div>
    </div>
  );
}
