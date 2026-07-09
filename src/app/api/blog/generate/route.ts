import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages = [
      {
        role: 'system' as const,
        content: `你是一个恋爱沟通技巧文章的作者。你的文章风格轻松幽默，像朋友聊天一样。

要求：
1. 文章主题从以下方向随机选择一个：如何读懂对方的情绪信号、冷战时如何打破僵局、道歉后如何重建信任、如何避免翻旧账、吵架时如何控制情绪、如何让对方感受到你的在乎、如何处理对方的无理取闹、如何在忙碌中维持感情

2. 文章结构：标题简洁有力、摘要50-80字、正文300-500字

3. 写作风格：口语化、多具体例子、适当emoji、结尾温暖鼓励

你必须严格按照以下JSON格式输出，不要输出任何其他内容：
{"title":"文章标题","summary":"文章摘要","content":"文章正文"}`,
      },
      {
        role: 'user' as const,
        content: '请写一篇关于恋爱沟通技巧的文章。',
      },
    ];

    // Collect all chunks from the stream
    let fullContent = '';
    const llmStream = client.stream(messages, {
      model: 'doubao-seed-2-0-pro-260215',
      temperature: 0.85,
    });

    for await (const chunk of llmStream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    console.log('LLM raw response:', fullContent.substring(0, 500));

    // Parse JSON from response - try multiple approaches
    let article: { title: string; summary: string; content: string } | null = null;

    // Approach 1: Try to find JSON object
    const jsonMatch = fullContent.match(/\{[\s\S]*"title"[\s\S]*"summary"[\s\S]*"content"[\s\S]*\}/);
    if (jsonMatch) {
      try {
        article = JSON.parse(jsonMatch[0]);
      } catch {
        // Try to fix common JSON issues
        const fixed = jsonMatch[0]
          .replace(/,\s*}/g, '}') // Remove trailing commas
          .replace(/,\s*]/g, ']');
        try {
          article = JSON.parse(fixed);
        } catch {
          console.error('Failed to parse JSON even after fixing');
        }
      }
    }

    // Approach 2: If JSON parsing failed, try to extract fields manually
    if (!article) {
      const titleMatch = fullContent.match(/"title"\s*:\s*"([^"]+)"/);
      const summaryMatch = fullContent.match(/"summary"\s*:\s*"([^"]+)"/);
      const contentMatch = fullContent.match(/"content"\s*:\s*"([\s\S]*?)"/);

      if (titleMatch && summaryMatch && contentMatch) {
        article = {
          title: titleMatch[1],
          summary: summaryMatch[1],
          content: contentMatch[1].replace(/\\n/g, '\n'),
        };
      }
    }

    if (!article || !article.title || !article.summary || !article.content) {
      console.error('Failed to extract article from LLM response');
      return NextResponse.json(
        { error: 'Failed to generate article' },
        { status: 500 }
      );
    }

    // Save to database
    const supabaseClient = getSupabaseClient();
    const { data, error } = await supabaseClient
      .from('blog_posts')
      .insert({
        title: article.title,
        summary: article.summary,
        content: article.content,
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to save article:', error.message);
      return NextResponse.json(
        { error: 'Failed to save article' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: data.id,
        title: data.title,
        summary: data.summary,
      },
    });
  } catch (error) {
    console.error('Error generating article:', error);
    return NextResponse.json(
      { error: 'Failed to generate article' },
      { status: 500 }
    );
  }
}
