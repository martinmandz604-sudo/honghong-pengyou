import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { VOICE_CONFIG } from '@/types/game';
import type { VoiceType } from '@/types/game';

// 清理文本：去掉括号里的动作描述和情绪提示
function cleanTextForSpeech(text: string): string {
  return text
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[「」『』]/g, '')
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voiceType, uid } = body as {
      text: string;
      voiceType: VoiceType;
      uid: string;
    };

    if (!text || !voiceType || !uid) {
      return NextResponse.json(
        { error: 'Missing required fields: text, voiceType, uid' },
        { status: 400 }
      );
    }

    const voiceConfig = VOICE_CONFIG[voiceType];
    if (!voiceConfig) {
      return NextResponse.json(
        { error: 'Invalid voice type' },
        { status: 400 }
      );
    }

    // 清理文本
    const cleanText = cleanTextForSpeech(text);
    if (!cleanText) {
      return NextResponse.json(
        { error: 'Text is empty after cleaning' },
        { status: 400 }
      );
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);

    // 根据情绪调整语速和音量
    let speechRate = 0;
    let loudnessRate = 0;

    // 简单的情绪推断（可以根据好感度传入做更精细调整）
    if (cleanText.includes('！') || cleanText.includes('!')) {
      speechRate = 10;
      loudnessRate = 10;
    }
    if (cleanText.includes('哼') || cleanText.includes('...')) {
      speechRate = -10;
      loudnessRate = -5;
    }

    const response = await client.synthesize({
      uid,
      text: cleanText,
      speaker: voiceConfig.speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
      speechRate,
      loudnessRate,
    });

    return NextResponse.json({
      audioUri: response.audioUri,
      audioSize: response.audioSize,
    });
  } catch (error) {
    console.error('TTS API error:', error);
    // TTS 失败不影响游戏继续
    return NextResponse.json(
      { error: 'TTS generation failed', audioUri: null },
      { status: 500 }
    );
  }
}
