import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const client = getSupabaseClient();
    const user = getAuthUser(request as any);

    // Get top 20 winning records by highest score
    const { data: records, error } = await client
      .from('game_records')
      .select('id, user_id, final_score, played_at')
      .eq('result', 'win')
      .order('final_score', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Failed to fetch leaderboard records:', error);
      return NextResponse.json(
        { error: 'Failed to fetch leaderboard' },
        { status: 500 }
      );
    }

    if (!records || records.length === 0) {
      return NextResponse.json({
        leaderboard: [],
        currentUserId: user?.userId || null,
      });
    }

    // Get unique user IDs
    const userIds = [...new Set(records.map(r => r.user_id))];

    // Fetch user info
    const { data: users, error: usersError } = await client
      .from('users')
      .select('id, username')
      .in('id', userIds);

    if (usersError) {
      console.error('Failed to fetch users:', usersError);
      return NextResponse.json(
        { error: 'Failed to fetch leaderboard' },
        { status: 500 }
      );
    }

    // Create a map of user ID to username
    const userMap = new Map((users || []).map(u => [u.id, u.username]));

    // For each user, find their highest score
    const userBestScores = new Map<number, { score: number; playedAt: string }>();
    for (const record of records) {
      if (!userBestScores.has(record.user_id) || record.final_score > userBestScores.get(record.user_id)!.score) {
        userBestScores.set(record.user_id, {
          score: record.final_score,
          playedAt: record.played_at,
        });
      }
    }

    // Format the leaderboard
    const leaderboard = Array.from(userBestScores.entries())
      .map(([userId, data]) => ({
        userId,
        username: userMap.get(userId) || 'Unknown',
        score: data.score,
        playedAt: data.playedAt,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
      .map((entry, index) => ({
        rank: index + 1,
        ...entry,
      }));

    return NextResponse.json({
      leaderboard,
      currentUserId: user?.userId || null,
    });
  } catch (error) {
    console.error('Leaderboard API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
