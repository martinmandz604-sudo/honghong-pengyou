// 性别
export type Gender = 'female' | 'male';

// 语音类型
export type VoiceType =
  | 'gentle-female'
  | 'cool-female'
  | 'cute-female'
  | 'deep-male'
  | 'gentle-male';

// 场景
export interface Scenario {
  id: string;
  title: string;
  description: string;
  openingDirection: string; // 场景专属开场引导
}

// 消息
export interface Message {
  id: string;
  role: 'user' | 'partner';
  content: string;
  audioUri?: string;
}

// 选项
export interface Option {
  id: string;
  content: string;
  score: number;
}

// 游戏阶段
export type GamePhase = 'start' | 'playing' | 'gameOver';

// 游戏状态
export interface GameState {
  phase: GamePhase;
  step: number;
  affection: number;
  gender: Gender | null;
  scenario: Scenario | null;
  voiceType: VoiceType | null;
  messages: Message[];
  currentOptions: Option[];
  gameOver: boolean;
  won: boolean;
  isLoading: boolean;
}

// 常量
export const INITIAL_AFFECTION = 20;
export const MAX_AFFECTION = 100;
export const MIN_AFFECTION = -50;
export const WIN_AFFECTION = 80;
export const MAX_ROUNDS = 10;

// 预设场景
export const SCENARIOS: Scenario[] = [
  {
    id: 'anniversary',
    title: '忘记纪念日',
    description: '今天是你们在一起三周年，你完全忘了...',
    openingDirection:
      '沉默了很久，终于开口。语气是压抑的失望，不是质问，而是"你居然忘了"的心寒。语速慢，中间可以有停顿。',
  },
  {
    id: 'late-night',
    title: '深夜不回消息',
    description: '你昨晚打游戏到凌晨三点，对方发了十几条消息你都没回...',
    openingDirection:
      '一整夜没睡的疲惫和委屈，语气是带着哭腔的质问，语速较快，带着急切和不安。',
  },
  {
    id: 'flirty-chat',
    title: '被发现和异性聊天',
    description: '对方看到你和异性朋友的暧昧聊天记录...',
    openingDirection:
      '拿着手机质问，语气是尖锐的、带着醋意和不安全感，但有害怕失去对方的脆弱底色。',
  },
  {
    id: 'lost-cat',
    title: '把对方的猫弄丢了',
    description: '你帮对方照顾猫的时候，猫跑丢了...',
    openingDirection:
      '焦急、崩溃、带着哭腔，不是生气而是恐惧，担心猫出事。语速快，中间可能有哽咽。',
  },
  {
    id: 'public-joke',
    title: '当众让对方没面子',
    description: '你在朋友聚会上开了一个过分的玩笑...',
    openingDirection:
      '强忍着的屈辱感，语气是冷的、克制的，但在某些地方会绷不住露出受伤的情绪。',
  },
];

// 语音配置
export const VOICE_CONFIG: Record<
  VoiceType,
  { speaker: string; label: string; gender: Gender }
> = {
  'gentle-female': {
    speaker: 'zh_female_xiaohe_uranus_bigtts',
    label: '温柔女声',
    gender: 'female',
  },
  'cool-female': {
    speaker: 'zh_female_vv_uranus_bigtts',
    label: '霸道御姐',
    gender: 'female',
  },
  'cute-female': {
    speaker: 'saturn_zh_female_keainvsheng_tob',
    label: '可爱软妹',
    gender: 'female',
  },
  'deep-male': {
    speaker: 'zh_male_m191_uranus_bigtts',
    label: '低沉男声',
    gender: 'male',
  },
  'gentle-male': {
    speaker: 'zh_male_taocheng_uranus_bigtts',
    label: '温柔男声',
    gender: 'male',
  },
};

// 获取根据性别筛选的语音列表
export function getVoiceOptions(gender: Gender): VoiceType[] {
  return Object.entries(VOICE_CONFIG)
    .filter(([, config]) => config.gender === gender)
    .map(([key]) => key as VoiceType);
}

// 获取情绪描述
export function getEmotionDescription(affection: number): string {
  if (affection <= 0) return '非常生气，冷暴力或激烈质问';
  if (affection <= 30) return '还在生气，但愿意听你说';
  if (affection <= 60) return '开始软化，嘴上生气但语气缓和';
  if (affection <= 80) return '快被哄好了，可能撒娇或小声说"哼"';
  return '原谅了，但还要你保证不再犯';
}
