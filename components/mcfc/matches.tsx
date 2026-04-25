'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription, // Added
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, MapPin, Home, Plane, ChevronLeft, ChevronRight } from 'lucide-react'

interface Match {
  id: string
  opponent: string
  competition: string
  matchDate: string
  venue: string
  isHome: boolean
  scoreFor: number | null
  scoreAgainst: number | null
  result: string | null
  mvpPlayer: string | null
  notes: string | null
}

interface MatchFormData {
  opponent: string
  competition: string
  matchDate: string
  venue: string
  isHome: boolean
  scoreFor: string
  scoreAgainst: string
  result: string
  mvpPlayer: string
  notes: string
}

const emptyForm: MatchFormData = {
  opponent: '',
  competition: '',
  matchDate: '',
  venue: 'Etihad Stadium',
  isHome: true,
  scoreFor: '',
  scoreAgainst: '',
  result: '',
  mvpPlayer: '',
  notes: '',
}

const COMPETITIONS = ['Premier League', 'Champions League', 'FA Cup', 'Carabao Cup', 'Community Shield', 'Friendly', 'Other']
const RESULTS = ['Win', 'Draw', 'Loss']

export default function Matches() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [competitionFilter, setCompetitionFilter] = useState('')
  const [resultFilter, setResultFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 10

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMatch, setEditingMatch] = useState<Match | null>(null)
  const [form, setForm] = useState<MatchFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchMatches = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (competitionFilter) params.set('competition', competitionFilter)
      if (resultFilter) params.set('result', resultFilter)
      params.set('page', String(page))
      params.set('limit', String(limit))

      const res = await fetch(`/api/matches?${params}`)
      const json = await res.json()
      if (json.success) {
        setMatches(json.data)
        setTotalPages(json.pagination.totalPages)
        setTotal(json.pagination.total)
      }
    } catch (err) {
      console.error('Failed to fetch matches:', err)
    } finally {
      setLoading(false)
    }
  }, [competitionFilter, resultFilter, page])

  useEffect(() => {
    fetchMatches()
  }, [fetchMatches])

  function openCreateDialog() {
    setEditingMatch(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEditDialog(match: Match) {
    setEditingMatch(match)
    setForm({
      opponent: match.opponent,
      competition: match.competition,
      matchDate: new Date(match.matchDate).toISOString().split('T')[0],
      venue: match.venue,
      isHome: match.isHome,
      scoreFor: match.scoreFor !== null ? String(match.scoreFor) : '',
      scoreAgainst: match.scoreAgainst !== null ? String(match.scoreAgainst) : '',
      result: match.result || '',
      mvpPlayer: match.mvpPlayer || '',
      notes: match.notes || '',
    })
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.opponent.trim() || !form.competition || !form.matchDate) {
      toast.error('Opponent, competition, and date are required')
      return
    }

    setSubmitting(true)
    try {
      const body = {
        opponent: form.opponent,
        competition: form.competition,
        matchDate: form.matchDate,
        venue: form.venue,
        isHome: form.isHome,
        scoreFor: form.scoreFor ? parseInt(form.scoreFor) : null,
        scoreAgainst: form.scoreAgainst ? parseInt(form.scoreAgainst) : null,
        result: form.result || null,
        mvpPlayer: form.mvpPlayer || null,
        notes: form.notes || null,
      }

      const url = editingMatch ? `/api/matches/${editingMatch.id}` : '/api/matches'
      const method = editingMatch ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()

      if (json.success) {
        toast.success(editingMatch ? 'Match updated successfully' : 'Match created successfully')
        setDialogOpen(false)
        fetchMatches()
      } else {
        toast.error(json.error || 'Something went wrong')
      }
    } catch {
      toast.error('Failed to save match')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/matches/${deleteId}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        toast.success('Match deleted successfully')
        setDeleteId(null)
        if (matches.length === 1 && page > 1) setPage(page - 1)
        else fetchMatches()
      } else {
        toast.error(json.error || 'Failed to delete match')
      }
    } catch {
      toast.error('Failed to delete match')
    } finally {
      setDeleting(false)
    }
  }

  function getResultBadge(result: string | null) {
    if (!result) return <Badge variant="outline">Upcoming</Badge>
    switch (result) {
      case 'Win': return <Badge className="mcfc-badge-win">Win</Badge>
      case 'Draw': return <Badge className="mcfc-badge-draw">Draw</Badge>
      case 'Loss': return <Badge className="mcfc-badge-loss">Loss</Badge>
      default: return <Badge variant="outline">{result}</Badge>
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function getCompetitionBadge(competition: string) {
    const colors: Record<string, string> = {
      'Premier League': 'bg-purple-100 text-purple-700',
      'Champions League': 'bg-blue-100 text-blue-700',
      'FA Cup': 'bg-red-100 text-red-700',
      'Carabao Cup': 'bg-orange-100 text-orange-700',
      'Community Shield': 'bg-green-100 text-green-700',
      'Friendly': 'bg-gray-100 text-gray-700',
    }
    return colors[competition] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Matches</h2>
          <p className="text-sm text-muted-foreground">{total} match{total !== 1 ? 'es' : ''} total</p>
        </div>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Match
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={competitionFilter || 'all'} onValueChange={(v) => { setCompetitionFilter(v === 'all' ? '' : v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Competition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Competitions</SelectItem>
                {COMPETITIONS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={resultFilter || 'all'} onValueChange={(v) => { setResultFilter(v === 'all' ? '' : v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Results</SelectItem>
                {RESULTS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Match List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-12 text-center text-muted-foreground">
            <p className="text-sm">No matches found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => (
            <Card key={match.id} className="border-0 shadow-sm mcfc-card-hover">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Date & Venue */}
                  <div className="flex-shrink-0 sm:w-28 text-center">
                    <p className="text-xs text-muted-foreground">{formatDate(match.matchDate)}</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      {match.isHome ? (
                        <Home className="h-3 w-3 text-green-500" />
                      ) : (
                        <Plane className="h-3 w-3 text-blue-500" />
                      )}
                      <span className="text-xs text-muted-foreground">{match.isHome ? 'Home' : 'Away'}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="hidden sm:block w-px h-12 bg-border" />

                  {/* Score & Result */}
                  <div className="flex-shrink-0 text-center sm:w-24">
                    {match.scoreFor !== null && match.scoreAgainst !== null ? (
                      <p className="text-2xl font-bold font-mono">
                        <span className={match.result === 'Win' ? 'text-green-600' : ''}>{match.scoreFor}</span>
                        <span className="text-muted-foreground mx-1">-</span>
                        <span className={match.result === 'Loss' ? 'text-red-600' : ''}>{match.scoreAgainst}</span>
                      </p>
                    ) : (
                      <p className="text-lg font-medium text-muted-foreground">vs</p>
                    )}
                    {getResultBadge(match.result)}
                  </div>

                  {/* Divider */}
                  <div className="hidden sm:block w-px h-12 bg-border" />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">vs {match.opponent}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <Badge variant="secondary" className={`text-xs ${getCompetitionBadge(match.competition)}`}>
                        {match.competition}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {match.venue}
                      </span>
                    </div>
                    {match.mvpPlayer && (
                      <p className="text-xs text-muted-foreground mt-1">
                        MVP: {match.mvpPlayer}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 flex-shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(match)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(match.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMatch ? 'Edit Match' : 'Add New Match'}
            </DialogTitle>
            {/* Add this block exactly as is */}
            <DialogDescription>
              Fill in the information below to {editingMatch ? 'update the existing' : 'create a new'} entry.
            </DialogDescription>
        </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="opponent">Opponent *</Label>
              <Input
                id="opponent"
                value={form.opponent}
                onChange={(e) => setForm({ ...form, opponent: e.target.value })}
                placeholder="e.g., Arsenal"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="competition">Competition *</Label>
                <Select value={form.competition} onValueChange={(v) => setForm({ ...form, competition: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select competition" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPETITIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="matchDate">Match Date *</Label>
                <Input
                  id="matchDate"
                  type="date"
                  value={form.matchDate}
                  onChange={(e) => setForm({ ...form, matchDate: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="isHome">Home/Away</Label>
                <Select value={form.isHome ? 'home' : 'away'} onValueChange={(v) => setForm({ ...form, isHome: v === 'home' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">Home</SelectItem>
                    <SelectItem value="away">Away</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scoreFor">Goals For</Label>
                <Input
                  id="scoreFor"
                  type="number"
                  min="0"
                  value={form.scoreFor}
                  onChange={(e) => setForm({ ...form, scoreFor: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scoreAgainst">Goals Against</Label>
                <Input
                  id="scoreAgainst"
                  type="number"
                  min="0"
                  value={form.scoreAgainst}
                  onChange={(e) => setForm({ ...form, scoreAgainst: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="result">Result</Label>
                <Select 
                    value={form.result || "none"} 
                    onValueChange={(v) => setForm({ ...form, result: v === "none" ? "" : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select result" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Use "none" for the default/unselected option */}
                    <SelectItem value="none">Select result</SelectItem> 
                    <SelectItem value="Win">Win</SelectItem>
                    <SelectItem value="Draw">Draw</SelectItem>
                    <SelectItem value="Loss">Loss</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mvpPlayer">MVP Player</Label>
              <Input
                id="mvpPlayer"
                value={form.mvpPlayer}
                onChange={(e) => setForm({ ...form, mvpPlayer: e.target.value })}
                placeholder="Player name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Match notes..."
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : editingMatch ? 'Update Match' : 'Create Match'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Match</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this match? This action cannot be undone and will also remove all associated match events.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
