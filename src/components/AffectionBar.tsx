'use client';

import {
  INITIAL_AFFECTION,
  MAX_AFFECTION,
  MIN_AFFECTION,
  WIN_AFFECTION,
} from '@/types/game';

interface AffectionBarProps {
  affection: number;
  previousAffection: number;
}

export default function AffectionBar({
  affection,
  previousAffection,
}: AffectionBarProps) {
  // 将好感度映射到 0-100 的百分比
  const percentage =
    ((affection - MIN_AFFECTION) / (MAX_AFFECTION - MIN_AFFECTION)) * 100;
  const diff = affection - previousAffection;

  function getColor(): string {
    if (affection <= 0) return '#ef4444'; // 红色
    if (affection <= 30) return '#f59e0b'; // 黄色
    if (affection <= 60) return '#3b82f6'; // 蓝色
    if (affection < WIN_AFFECTION) return '#3b82f6'; // 蓝色
    return '#22c55e'; // 绿色
  }

  function getLabel(): string {
    if (affection <= 0) return '💥 危险';
    if (affection <= 30) return '😤 还在生气';
    if (affection <= 60) return '😏 开始软化';
    if (affection < WIN_AFFECTION) return '😊 快哄好了';
    return '🥰 哄好了！';
  }

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium whitespace-nowrap text-gray-500">
          {getLabel()}
        </span>
        <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(0, Math.min(100, percentage))}%`,
              backgroundColor: getColor(),
            }}
          />
        </div>
        <div className="flex items-center min-w-[60px] justify-end">
          <span className="text-sm font-bold text-gray-700">{affection}</span>
          {diff !== 0 && (
            <span
              className={`ml-1 text-xs font-bold animate-bounce ${
                diff > 0 ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {diff > 0 ? `+${diff}` : diff}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
