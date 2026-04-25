'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, UserCheck, UserX, Trophy, Swords, Target, Calendar, ClipboardList } from 'lucide-react'

interface DashboardStats {
  players: { total: number; active: number; injured: number }
  matches: { total: number; wins: number; draws: number; losses: number; winPercentage: number }
  goals: { total: number }
  assists: { total: number }
  trophies: { total: number }
  staff: { total: number }
  upcomingSessions: Array<{
    id: string
    sessionDate: string
    sessionType: string
    duration: number
    location: string
    coach: string | null
    trainingAttendance: Array<{ id: string }>
  }>
  recentMatches: Array<{
    id: string
    opponent: string
    competition: string
    matchDate: string
    isHome: boolean
    scoreFor: number | null
    scoreAgainst: number | null
    result: string | null
  }>
  topScorers: Array<{
    id: string
    firstName: string
    lastName: string
    jerseyNumber: number
    position: string
    goals: number
  }>
  topAssisters: Array<{
    id: string
    firstName: string
    lastName: string
    jerseyNumber: number
    position: string
    assists: number
  }>
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  async function fetchStats() {
    try {
      const res = await fetch('/api/stats')
      const json = await res.json()
      if (json.success) {
        setStats(json.data)
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    } finally {
      setLoading(false)
    }
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function getResultBadge(result: string | null) {
    if (!result) return <Badge variant="outline">Scheduled</Badge>
    switch (result) {
      case 'Win': return <Badge className="mcfc-badge-win">W</Badge>
      case 'Draw': return <Badge className="mcfc-badge-draw">D</Badge>
      case 'Loss': return <Badge className="mcfc-badge-loss">L</Badge>
      default: return <Badge variant="outline">{result}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Unable to load dashboard data.</p>
        <button onClick={fetchStats} className="mt-2 text-primary hover:underline">Try again</button>
      </div>
    )
  }

  const statCards = [
    { title: 'Total Players', value: stats.players.total, icon: Users, color: 'text-blue-500' },
    { title: 'Active Players', value: stats.players.active, icon: UserCheck, color: 'text-green-500' },
    { title: 'Injured', value: stats.players.injured, icon: UserX, color: 'text-red-500' },
    { title: 'Total Matches', value: stats.matches.total, icon: Swords, color: 'text-orange-500' },
    { title: 'Wins', value: stats.matches.wins, icon: Trophy, color: 'text-emerald-500' },
    { title: 'Goals Scored', value: stats.goals.total, icon: Target, color: 'text-purple-500' },
    { title: 'Trophies', value: stats.trophies.total, icon: Trophy, color: 'text-yellow-500' },
    { title: 'Staff Members', value: stats.staff.total, icon: ClipboardList, color: 'text-cyan-500' },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.title} className="mcfc-card-hover border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`p-2.5 rounded-lg bg-muted/50 ${card.color}`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Win Rate Card */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Season Win Rate</p>
              <p className="text-3xl font-bold mt-1">{stats.matches.winPercentage}%</p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-muted-foreground">Wins: {stats.matches.wins}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="text-muted-foreground">Draws: {stats.matches.draws}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Losses: {stats.matches.losses}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Matches & Top Scorers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Matches */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Recent Matches
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {stats.recentMatches.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No matches recorded yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Opponent</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground hidden sm:table-cell">Competition</th>
                      <th className="text-center py-2 px-3 font-medium text-muted-foreground">Score</th>
                      <th className="text-center py-2 px-3 font-medium text-muted-foreground">Result</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground hidden md:table-cell">Venue</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground hidden lg:table-cell">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentMatches.map((match) => (
                      <tr key={match.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-3 font-medium">{match.opponent}</td>
                        <td className="py-2.5 px-3 text-muted-foreground hidden sm:table-cell">{match.competition}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold">
                          {match.scoreFor !== null && match.scoreAgainst !== null
                            ? `${match.scoreFor} - ${match.scoreAgainst}`
                            : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-center">{getResultBadge(match.result)}</td>
                        <td className="py-2.5 px-3 text-muted-foreground hidden md:table-cell">
                          {match.isHome ? 'Home' : 'Away'}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground hidden lg:table-cell">{formatDate(match.matchDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Scorers */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Top Scorers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {stats.topScorers.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No goals scored yet</p>
            ) : (
              <div className="space-y-3">
                {stats.topScorers.map((player, index) => (
                  <div key={player.id} className="flex items-center gap-3">
                    <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-muted text-muted-foreground'
                    }`}>
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{player.firstName} {player.lastName}</p>
                      <p className="text-xs text-muted-foreground">#{player.jerseyNumber} · {player.position}</p>
                    </div>
                    <span className="text-lg font-bold text-primary">{player.goals}</span>
                  </div>
                ))}
              </div>
            )}

            {stats.topAssisters.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-muted-foreground mb-3">Top Assists</h4>
                <div className="space-y-2.5">
                  {stats.topAssisters.slice(0, 3).map((player) => (
                    <div key={player.id} className="flex items-center gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold bg-muted text-muted-foreground">
                        A
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{player.firstName} {player.lastName}</p>
                        <p className="text-xs text-muted-foreground">#{player.jerseyNumber} · {player.position}</p>
                      </div>
                      <span className="text-lg font-bold text-sky-500">{player.assists}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Training Sessions */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Upcoming Training Sessions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {stats.upcomingSessions.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No upcoming training sessions</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.upcomingSessions.map((session) => (
                <div key={session.id} className="p-4 rounded-lg border border-border/50 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="secondary">{session.sessionType}</Badge>
                    <span className="text-xs text-muted-foreground">{session.duration} min</span>
                  </div>
                  <p className="font-medium text-sm">{formatDate(session.sessionDate)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{session.location}</p>
                  {session.coach && <p className="text-xs text-muted-foreground">Coach: {session.coach}</p>}
                  <div className="mt-2 text-xs text-muted-foreground">
                    {session.trainingAttendance.length} player(s) attending
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
