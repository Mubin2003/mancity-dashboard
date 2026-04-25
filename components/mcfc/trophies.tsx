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
  DialogDescription, 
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
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Trophy } from 'lucide-react'

interface Trophy {
  id: string
  name: string
  competition: string
  season: string
  dateWon: string
  description: string | null
  image: string | null
}

interface TrophyFormData {
  name: string
  competition: string
  season: string
  dateWon: string
  description: string
}

const emptyForm: TrophyFormData = {
  name: '',
  competition: '',
  season: '',
  dateWon: '',
  description: '',
}

const COMPETITIONS = ['Premier League', 'Champions League', 'FA Cup', 'Carabao Cup', 'Community Shield', 'FIFA Club World Cup', 'UEFA Super Cup', 'Other']

function getTrophyIcon(competition: string) {
  const icons: Record<string, string> = {
    'Premier League': '🏆',
    'Champions League': '🌟',
    'FA Cup': '🥇',
    'Carabao Cup': '🥈',
    'Community Shield': '🛡️',
    'FIFA Club World Cup': '🌍',
    'UEFA Super Cup': '⭐',
  }
  return icons[competition] || '🏆'
}

function getCompetitionGradient(competition: string) {
  const gradients: Record<string, string> = {
    'Premier League': 'from-purple-500 to-purple-700',
    'Champions League': 'from-blue-500 to-blue-800',
    'FA Cup': 'from-red-500 to-red-700',
    'Carabao Cup': 'from-orange-400 to-orange-600',
    'Community Shield': 'from-green-500 to-green-700',
    'FIFA Club World Cup': 'from-indigo-500 to-indigo-700',
    'UEFA Super Cup': 'from-sky-400 to-sky-600',
  }
  return gradients[competition] || 'from-gray-400 to-gray-600'
}

export default function Trophies() {
  const [trophies, setTrophies] = useState<Trophy[]>([])
  const [loading, setLoading] = useState(true)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTrophy, setEditingTrophy] = useState<Trophy | null>(null)
  const [form, setForm] = useState<TrophyFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchTrophies = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/trophies')
      const json = await res.json()
      if (json.success) {
        setTrophies(json.data)
      }
    } catch (err) {
      console.error('Failed to fetch trophies:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTrophies()
  }, [fetchTrophies])

  function openCreateDialog() {
    setEditingTrophy(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEditDialog(trophy: Trophy) {
    setEditingTrophy(trophy)
    setForm({
      name: trophy.name,
      competition: trophy.competition,
      season: trophy.season,
      dateWon: new Date(trophy.dateWon).toISOString().split('T')[0],
      description: trophy.description || '',
    })
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.competition || !form.season || !form.dateWon) {
      toast.error('Name, competition, season, and date are required')
      return
    }

    setSubmitting(true)
    try {
      const url = editingTrophy ? `/api/trophies/${editingTrophy.id}` : '/api/trophies'
      const method = editingTrophy ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json()

      if (json.success) {
        toast.success(editingTrophy ? 'Trophy updated successfully' : 'Trophy added successfully')
        setDialogOpen(false)
        fetchTrophies()
      } else {
        toast.error(json.error || 'Something went wrong')
      }
    } catch {
      toast.error('Failed to save trophy')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/trophies/${deleteId}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        toast.success('Trophy deleted successfully')
        setDeleteId(null)
        fetchTrophies()
      } else {
        toast.error(json.error || 'Failed to delete trophy')
      }
    } catch {
      toast.error('Failed to delete trophy')
    } finally {
      setDeleting(false)
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Trophy Cabinet</h2>
          <p className="text-sm text-muted-foreground">{trophies.length} trophy{trophies.length !== 1 ? 'ies' : ''} won</p>
        </div>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Trophy
        </Button>
      </div>

      {/* Trophy Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : trophies.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <Trophy className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground text-sm">No trophies recorded yet</p>
            <p className="text-muted-foreground text-xs mt-1">Add trophies to fill the cabinet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trophies.map((trophy) => (
            <Card key={trophy.id} className="border-0 shadow-sm mcfc-card-hover overflow-hidden">
              {/* Trophy Header with gradient */}
              <div className={`bg-gradient-to-r ${getCompetitionGradient(trophy.competition)} p-4 text-white relative`}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-3xl">{getTrophyIcon(trophy.competition)}</span>
                    <h3 className="font-bold mt-2 text-sm leading-tight">{trophy.name}</h3>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20"
                      onClick={() => openEditDialog(trophy)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20"
                      onClick={() => setDeleteId(trophy.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-white/80 text-xs mt-1">{trophy.competition}</p>
              </div>

              {/* Trophy Details */}
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Season</span>
                    <Badge variant="secondary" className="text-xs font-semibold">{trophy.season}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Date Won</span>
                    <span className="text-xs font-medium">{formatDate(trophy.dateWon)}</span>
                  </div>
                  {trophy.description && (
                    <p className="text-xs text-muted-foreground mt-2 pt-2 border-t line-clamp-2">
                      {trophy.description}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingTrophy ? 'Edit Trophy' : 'Add Trophy'}</DialogTitle>
            <DialogDescription>
              Log a new trophy won by the team.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Trophy Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Premier League Trophy"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="competition">Competition *</Label>
                <Input
                  id="competition"
                  value={form.competition}
                  onChange={(e) => setForm({ ...form, competition: e.target.value })}
                  placeholder="e.g., Premier League"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="season">Season *</Label>
                <Input
                  id="season"
                  value={form.season}
                  onChange={(e) => setForm({ ...form, season: e.target.value })}
                  placeholder="e.g., 2024-25"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateWon">Date Won *</Label>
              <Input
                id="dateWon"
                type="date"
                value={form.dateWon}
                onChange={(e) => setForm({ ...form, dateWon: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Details about this achievement..."
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : editingTrophy ? 'Update Trophy' : 'Add Trophy'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Trophy</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this trophy from the cabinet? This action cannot be undone.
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
