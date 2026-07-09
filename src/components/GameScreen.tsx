'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useGame } from '@/context/GameContext';
import { VOICE_CONFIG, MAX_ROUNDS, WIN_AFFECTION } from '@/types/game';
import type { Option, Message } from '@/types/game';
import AffectionBar from './AffectionBar';
import LoadingAnimation from './LoadingAnimation';
import { Volume2, VolumeX } from 'lucide-react';

// 生成唯一 uid
function generateUid(): string {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function GameScreen() {
  const {
    gameState,
    selectOption,
    setPartnerResponse,
    setLoading,
    updateMessageAudio,
  } = useGame();
  const {
    step,
    affection,
    gender,
    scenario,
    voiceType,
    messages,
    currentOptions,
    gameOver,
    won,
    isLoading,
  } = gameState;

  const chatEndRef = useRef<HTMLDivElement>(null);
  const isGeneratingRef = useRef(false);
  const lastGeneratedStepRef = useRef(0);
  const uidRef = useRef(generateUid());
  const [previousAffection, setPreviousAffection] = useState(affection);
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 自动滚动到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, isLoading]);

  // 生成对话
  const generateRound = useCallback(async () => {
    if (!gender || !scenario || !voiceType || isGeneratingRef.current || gameOver)
      return;
    // 避免重复生成同一轮
    if (step <= lastGeneratedStepRef.current) return;

    isGeneratingRef.current = true;
    lastGeneratedStepRef.current = step;
    setLoading(true);
    setStreamingText('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender,
          scenarioTitle: scenario.title,
          scenarioDescription: scenario.description,
          openingDirection: scenario.openingDirection,
          messages: messages.map((m: Message) => ({
            role: m.role,
            content: m.content,
          })),
          affection,
          step,
        }),
      });

      if (!response.ok) {
        throw new Error('Chat API failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let buffer = '';
      let partnerMessage = '';
      let finalOptions: Option[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.type === 'text') {
                setStreamingText((prev) => prev + parsed.content);
              } else if (parsed.type === 'complete') {
                partnerMessage = parsed.partnerMessage;
                finalOptions = parsed.options;
              }
            } catch {
              // 忽略 SSE 解析错误
            }
          }
        }
      }

      setIsStreaming(false);
      setStreamingText('');

      if (partnerMessage && finalOptions.length > 0) {
        setPartnerResponse(partnerMessage, finalOptions);
      } else {
        // 降级
        setPartnerResponse('（叹气）你到底想说什么...', []);
      }
    } catch (error) {
      console.error('Generate round error:', error);
      setIsStreaming(false);
      setStreamingText('');
      setPartnerResponse('（叹气）你到底想说什么...', []);
    } finally {
      isGeneratingRef.current = false;
    }
  }, [
    gender,
    scenario,
    voiceType,
    messages,
    affection,
    step,
    gameOver,
    setPartnerResponse,
    setLoading,
  ]);

  // 当 step 变化时触发生成（不检查 isLoading，因为 startGame 会设 isLoading=true）
  useEffect(() => {
    if (step > 0 && !gameOver && !isGeneratingRef.current) {
      generateRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, gameOver]);

  // 跟踪好感度变化
  useEffect(() => {
    if (affection !== previousAffection) {
      setPreviousAffection(affection);
    }
  }, [affection, previousAffection]);

  // TTS 语音生成（与前端展示并行）
  useEffect(() => {
    const lastPartnerMsg = [...messages]
      .reverse()
      .find((m) => m.role === 'partner');
    if (lastPartnerMsg && !lastPartnerMsg.audioUri && voiceType && !isLoading) {
      fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: lastPartnerMsg.content,
          voiceType,
          uid: uidRef.current,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.audioUri) {
            updateMessageAudio(lastPartnerMsg.id, data.audioUri);
          }
        })
        .catch((err) => {
          console.error('TTS fetch error:', err);
        });
    }
  }, [messages, voiceType, isLoading, updateMessageAudio]);

  // 播放/停止语音
  const toggleAudio = (messageId: string, audioUri: string) => {
    if (playingAudioId === messageId) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(audioUri);
    audio.onended = () => setPlayingAudioId(null);
    audio.onerror = () => setPlayingAudioId(null);
    audio.play().catch(() => {});
    audioRef.current = audio;
    setPlayingAudioId(messageId);
  };

  // 处理选项选择
  const handleSelectOption = (option: Option) => {
    if (isLoading || isStreaming) return;
    setPreviousAffection(affection);
    if (playingAudioId) {
      audioRef.current?.pause();
      setPlayingAudioId(null);
    }
    selectOption(option);
  };

  // 获取头像 SVG
  const PartnerAvatar = () => (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100">
      <svg viewBox="0 0 40 40" className="h-8 w-8">
        <circle cx="20" cy="16" r="10" fill="#f9a8d4" />
        <circle cx="16" cy="14" r="1.5" fill="#333" />
        <circle cx="24" cy="14" r="1.5" fill="#333" />
        <path
          d="M16 20 Q20 24 24 20"
          stroke="#333"
          strokeWidth="1.5"
          fill="none"
        />
        <ellipse cx="20" cy="8" rx="10" ry="6" fill="#f472b6" />
      </svg>
    </div>
  );

  const UserAvatar = () => (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100">
      <span className="text-sm font-bold text-blue-600">我</span>
    </div>
  );

  if (!gender || !scenario) return null;

  return (
    <div className="flex h-screen flex-col bg-gradient-to-b from-pink-50 via-purple-25 to-blue-50">
      {/* 顶部状态栏 */}
      <div className="shrink-0 border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 pt-3">
          <div className="flex items-center gap-2">
            <PartnerAvatar />
            <div>
              <div className="text-sm font-semibold text-gray-800">
                {gender === 'female' ? '女朋友' : '男朋友'}
              </div>
              <div className="text-xs text-gray-400">{scenario.title}</div>
            </div>
          </div>
          <div className="text-xs font-medium text-gray-400">
            第 {Math.min(step, MAX_ROUNDS)} 轮 / 共 {MAX_ROUNDS} 轮
          </div>
        </div>
        <AffectionBar
          affection={affection}
          previousAffection={previousAffection}
        />
      </div>

      {/* 对话区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`mb-4 flex ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.role === 'partner' && (
              <div className="mr-2 mt-1">
                <PartnerAvatar />
              </div>
            )}
            <div className="max-w-[75%]">
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'partner'
                    ? 'rounded-bl-md bg-white text-gray-800 shadow-sm'
                    : 'rounded-br-md bg-rose-400 text-white'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'partner' && msg.audioUri && (
                <button
                  onClick={() => toggleAudio(msg.id, msg.audioUri!)}
                  className="mt-1 flex items-center gap-1 text-xs text-gray-400 transition-colors hover:text-rose-400"
                >
                  {playingAudioId === msg.id ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  {playingAudioId === msg.id ? '停止' : '播放语音'}
                </button>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="ml-2 mt-1">
                <UserAvatar />
              </div>
            )}
          </div>
        ))}

        {/* 流式文本（打字机效果） */}
        {isStreaming && streamingText && (
          <div className="mb-4 flex justify-start">
            <div className="mr-2 mt-1">
              <PartnerAvatar />
            </div>
            <div className="max-w-[75%]">
              <div className="rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm leading-relaxed text-gray-800 shadow-sm">
                {streamingText}
                <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-rose-400" />
              </div>
            </div>
          </div>
        )}

        {/* 加载动画 */}
        {isLoading && !isStreaming && (
          <LoadingAnimation gender={gender} />
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 选项区域 */}
      {currentOptions.length > 0 && !isLoading && (
        <div className="shrink-0 border-t border-gray-100 bg-white/90 px-4 py-3 backdrop-blur-sm">
          <div className="grid gap-2">
            {currentOptions.map((option, idx) => (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option)}
                className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-left text-sm leading-relaxed text-gray-700 transition-all hover:border-rose-300 hover:bg-rose-50 active:scale-[0.98]"
                style={{
                  animation: `fadeInSlideUp 0.3s ${idx * 80}ms ease-out both`,
                }}
              >
                {option.content}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
