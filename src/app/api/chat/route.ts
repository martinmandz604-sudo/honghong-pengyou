import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { Message } from '@/types/game';

// 构建系统提示词
function buildSystemPrompt(
  gender: string,
  scenarioTitle: string,
  scenarioDescription: string,
  openingDirection: string,
  affection: number,
  step: number,
  isFirstRound: boolean
): string {
  const genderLabel = gender === 'female' ? '女朋友' : '男朋友';
  const pronoun = gender === 'female' ? '她' : '他';

  const emotionGuide = getEmotionGuide(affection);

  let prompt = `你是一个"哄哄模拟器"游戏中的AI角色。你扮演用户的${genderLabel}，现在正在和用户生气。

## 场景
${scenarioTitle}：${scenarioDescription}

## 核心规则
1. 你是正在生气的${genderLabel}，用户的回应决定你的态度
2. 你的情绪要根据好感度变化：${emotionGuide}
3. 每轮你必须说一句话，然后给出6个选项让用户选择
4. 选项中2个是加分选项（+5到+20），4个是减分选项（-5到-30）
5. 减分选项中，2-3个必须是奇葩搞笑选项（离谱到好笑，让人忍不住想选）
6. 加分选项类型：真诚道歉、具体弥补方案、提起共同回忆
7. 减分选项类型：敷衍/转移话题/找借口（1-2个），奇葩搞笑（2-3个）
8. 选项顺序要随机打乱，不要把加分项固定在某个位置
9. 对话要和前面连贯，模拟同一段连续对话
10. 不能出现重复的对话和选项
11. 文风俏皮搞笑，${pronoun}生气时也要带点可爱，不要真的让人不舒服
12. 可以在对话中用括号表示动作或语气，如(叹气)、(小声嘟囔)等

## 输出格式
你必须严格按照以下JSON格式输出，不要输出任何其他内容：
{
  "message": "你说的话",
  "options": [
    {"id": "1", "content": "选项1内容", "score": 15},
    {"id": "2", "content": "选项2内容", "score": 10},
    {"id": "3", "content": "选项3内容", "score": -5},
    {"id": "4", "content": "选项4内容", "score": -10},
    {"id": "5", "content": "选项5内容", "score": -20},
    {"id": "6", "content": "选项6内容", "score": -25}
  ]
}

## 好感度系统
- 当前好感度：${affection}（满分100，最低-50）
- 当前轮次：第${step}轮/共10轮
- 胜利条件：好感度达到80
- 失败条件：好感度降到-50以下

## 搞笑选项示例
- "要不我给你跳一段？"
- "我错了，但你也有错啊你不应该生气"
- "我请你吃肯德基疯狂星期四行不行"
- "那...那我原地去世行吗"
- "我是狗，汪汪汪，你可以不生气了吗"
`;

  if (isFirstRound) {
    prompt += `\n## 本轮特殊要求
这是第一轮对话。${pronoun}的开场方式：${openingDirection}
说第一句话后给出6个选项。`;
  }

  return prompt;
}

function getEmotionGuide(affection: number): string {
  if (affection <= 0)
    return '非常生气，冷暴力或激烈质问，可能摔东西或说狠话';
  if (affection <= 30) return '还在生气，但愿意听你说，偶尔会反驳';
  if (affection <= 60)
    return '开始软化，嘴上生气但语气缓和，可能会嘟囔';
  if (affection <= 80) return '快被哄好了，可能撒娇或小声说"哼"';
  return '原谅了，但还要你保证不再犯，可能还会有点小傲娇';
}

// 校验并修正 LLM 输出的选项
function validateOptions(
  options: Array<{ id: string; content: string; score: number }>
): Array<{ id: string; content: string; score: number }> {
  const defaultPositive = [
    { id: 'dp1', content: '对不起，我真的知道错了，以后不会再这样了', score: 10 },
    { id: 'dp2', content: '我会用实际行动证明我改了，给我一个机会好吗', score: 15 },
  ];
  const defaultNegative = [
    { id: 'dn1', content: '好吧好吧我错了行了吧', score: -10 },
    { id: 'dn2', content: '那我是不是应该原地消失？', score: -20 },
    { id: 'dn3', content: '你别生气了，生气对皮肤不好', score: -15 },
    { id: 'dn4', content: '我给你表演一个原地去世', score: -25 },
  ];

  if (!Array.isArray(options) || options.length === 0) {
    return [...defaultPositive, ...defaultNegative];
  }

  // 确保恰好6个选项
  let result = options.slice(0, 6).map((opt, idx) => ({
    id: opt.id || String(idx + 1),
    content: typeof opt.content === 'string' && opt.content.trim() ? opt.content : '...',
    score: typeof opt.score === 'number' ? opt.score : 0,
  }));

  // Clamp 分值到合理范围
  result = result.map((opt) => ({
    ...opt,
    score: Math.max(-30, Math.min(20, opt.score)),
  }));

  // 统计加分和减分选项数量
  const positiveCount = result.filter((o) => o.score > 0).length;
  const negativeCount = result.filter((o) => o.score < 0).length;

  // 如果加分项不够，补充
  if (positiveCount < 2) {
    const needed = 2 - positiveCount;
    for (let i = 0; i < needed && result.length < 6; i++) {
      result.push({ ...defaultPositive[i] });
    }
  }

  // 如果减分项不够，补充
  if (negativeCount < 4) {
    const needed = 4 - negativeCount;
    for (let i = 0; i < needed && result.length < 6; i++) {
      result.push({ ...defaultNegative[i] });
    }
  }

  // 确保恰好6个
  result = result.slice(0, 6);

  // 随机打乱顺序
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  // 重新分配 ID
  result = result.map((opt, idx) => ({ ...opt, id: String(idx + 1) }));

  return result;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      gender,
      scenarioTitle,
      scenarioDescription,
      openingDirection,
      messages,
      affection,
      step,
    } = body as {
      gender: string;
      scenarioTitle: string;
      scenarioDescription: string;
      openingDirection: string;
      messages: Message[];
      affection: number;
      step: number;
    };

    if (!gender || !scenarioTitle) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const isFirstRound = messages.length === 0;
    const systemPrompt = buildSystemPrompt(
      gender,
      scenarioTitle,
      scenarioDescription || '',
      openingDirection || '',
      affection,
      step,
      isFirstRound
    );

    // 构建对话历史
    const chatHistory: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
    ];

    // 添加历史消息
    for (const msg of messages) {
      chatHistory.push({
        role: msg.role === 'partner' ? 'assistant' : 'user',
        content: msg.content,
      });
    }

    // 如果是第一轮，添加一个触发消息
    if (isFirstRound) {
      chatHistory.push({
        role: 'user',
        content: '（游戏开始，请说出你的第一句话并给出6个选项）',
      });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 使用流式输出，通过 SSE 推送给前端
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullContent = '';

        try {
          const llmStream = client.stream(chatHistory, {
            model: 'doubao-seed-2-0-pro-260215',
            temperature: 0.85,
          });

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;

              // 推送文本片段
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: 'text', content: text })}\n\n`
                )
              );
            }
          }

          // 解析最终 JSON
          let parsed: { message?: string; options?: Array<{ id: string; content: string; score: number }> };
          try {
            // 尝试从完整内容中提取 JSON
            const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              parsed = JSON.parse(jsonMatch[0]);
            } else {
              parsed = { message: fullContent, options: [] };
            }
          } catch {
            parsed = { message: fullContent, options: [] };
          }

          const partnerMessage =
            typeof parsed.message === 'string' && parsed.message.trim()
              ? parsed.message
              : '...';

          const validatedOptions = validateOptions(parsed.options || []);

          // 推送完整的结构化数据
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'complete',
                partnerMessage,
                options: validatedOptions,
              })}\n\n`
            )
          );

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('LLM stream error:', error);
          // 降级：返回默认对话
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'complete',
                partnerMessage: '（叹气）你到底想说什么...',
                options: validateOptions([]),
              })}\n\n`
            )
          );
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
