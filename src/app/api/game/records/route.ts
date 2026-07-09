import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getAuthUser } from '@/lib/auth';

// POST /api/game/records - 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    // 验证登录状态
    const authUser = getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const body = await request.json();
    const { scenario, final_score, result } = body;

    // 参数校验
    if (!scenario || typeof final_score !== 'number' || !result) {
      return NextResponse.json({ error: '参数不完整' }, { status: 400 });
    }

    if (!['win', 'lose'].includes(result)) {
      return NextResponse.json({ error: 'result 必须为 win 或 lose' }, { status: 400 });
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('game_records')
      .insert({
        user_id: authUser.userId,
        scenario,
        final_score,
        result,
      })
      .select('id, scenario, final_score, result, played_at')
      .single();

    if (error) {
      console.error('Save game record error:', error);
      return NextResponse.json({ error: '保存失败' }, { status: 500 });
    }

    return NextResponse.json({ success: true, record: data });
  } catch (err) {
    console.error('Save game record error:', err);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// GET /api/game/records - 获取当前用户的游戏记录
export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('game_records')
      .select('id, scenario, final_score, result, played_at')
      .eq('user_id', authUser.userId)
      .order('played_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Get game records error:', error);
      return NextResponse.json({ error: '获取失败' }, { status: 500 });
    }

    return NextResponse.json({ success: true, records: data || [] });
  } catch (err) {
    console.error('Get game records error:', err);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
