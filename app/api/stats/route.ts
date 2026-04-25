import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/stats - Dashboard Statistics
export async function GET() {
  try {
    const [
      playerStats,
      matchResults,
      totalGoalsAndAssists,
      trophyCount,
      staffCount,
      upcomingSessions,
      recentMatches,
      topScorers,
      topAssisters,
    ] = await Promise.all([
      // Player counts
      Promise.all([
        db.player.count(),
        db.player.count({ where: { status: 'Active' } }),
        db.player.count({ where: { status: 'Injured' } }),
      ]),

      // Match results
      Promise.all([
        db.match.count(),
        db.match.count({ where: { result: 'Win' } }),
        db.match.count({ where: { result: 'Draw' } }),
        db.match.count({ where: { result: 'Loss' } }),
      ]),

      // Goals and assists
      db.player.aggregate({
        _sum: { goals: true, assists: true },
      }),

      // Trophy count
      db.trophy.count(),

      // Staff count
      db.staff.count(),

      // Upcoming training sessions (next 3 from now)
      db.trainingSession.findMany({
        where: { sessionDate: { gte: new Date() } },
        orderBy: { sessionDate: 'asc' },
        take: 3,
      }),

      // Recent match results (last 5)
      db.match.findMany({
        orderBy: { matchDate: 'desc' },
        take: 5,
      }),

      // Top 5 scorers
      db.player.findMany({
        orderBy: { goals: 'desc' },
        take: 5,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          jerseyNumber: true,
          position: true,
          image: true,
          goals: true,
        },
      }),

      // Top 5 assisters
      db.player.findMany({
        orderBy: { assists: 'desc' },
        take: 5,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          jerseyNumber: true,
          position: true,
          image: true,
          assists: true,
        },
      }),
    ]);

    const [totalPlayers, activePlayers, injuredPlayers] = playerStats;
    const [totalMatches, wins, draws, losses] = matchResults;
    const totalGoals = totalGoalsAndAssists._sum.goals ?? 0;
    const totalAssists = totalGoalsAndAssists._sum.assists ?? 0;
    const playedMatches = wins + draws + losses;
    const winPercentage = playedMatches > 0 ? Math.round((wins / playedMatches) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        players: {
          total: totalPlayers,
          active: activePlayers,
          injured: injuredPlayers,
        },
        matches: {
          total: totalMatches,
          wins,
          draws,
          losses,
          winPercentage,
        },
        goals: {
          total: totalGoals,
        },
        assists: {
          total: totalAssists,
        },
        trophies: {
          total: trophyCount,
        },
        staff: {
          total: staffCount,
        },
        upcomingSessions,
        recentMatches,
        topScorers,
        topAssisters,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}
