'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Clock, MapPin, User, Users, Calendar } from 'lucide-react'

interface TrainingSession {
  id: string
  sessionDate: string
  sessionType: string
  duration: number
  location: string
  coach: string | null
  description: string | null
  trainingAttendance: Array<{ id: string }>
}

interface TrainingFormData {
  sessionDate: string
  sessionType: string
  duration: string
  location: string
  coach: string
  description: string
}

const emptyForm: TrainingFormData = {
  sessionDate: '',
  sessionType: '',
  duration: '90',
  location: 'Etihad Training Complex',
  coach: '',
  description: '',
}

const SESSION_TYPES = ['Tactical', 'Fitness', 'Recovery', 'Match Preparation', 'Set Pieces']

function getSessionTypeColor(type: string) {
  const colors: Record<string, string> = {
    'Tactical': 'bg-blue-100 text-blue-700',
    'Fitness': 'bg-orange-100 text-orange-700',
    'Recovery': 'bg-green-100 text-green-700',
    'Match Preparation': 'bg-purple-100 text-purple-700',
    'Set Pieces': 'bg-red-100 text-red-700',
  }
  return colors[type] || 'bg-gray-100 text-gray-700'
}

function getSessionTypeIcon(type: string) {
  const icons: Record<string, string> = {
    'Tactical': '🧠',
    'Fitness': '💪',
    'Recovery': '🧘',
    'Match Preparation': '⚽',
    'Set Pieces': '🎯',
  }
  return icons[type] || '📋'
}

export default function Training() {
  const [sessions, setSessions] = useState<TrainingSession[]>([])
  const [loading, setLoading] = useState(true)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSession, setEditingSession] = useState<TrainingSession | null>(null)
  const [form, setForm] = useState<TrainingFormData>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchSessions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/training')
      const json = await res.json()
      if (json.success) {
        setSessions(json.data)
      }
    } catch (err) {
      console.error('Failed to fetch training sessions:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions()
  }, [fetchSessions])

  function openCreateDialog() {
    setEditingSession(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  function openEditDialog(session: TrainingSession) {
    setEditingSession(session)
    setForm({
      sessionDate: new Date(session.sessionDate).toISOString().split('T')[0],
      sessionType: session.sessionType,
      duration: String(session.duration),
      location: session.location,
      coach: session.coach || '',
      description: session.description || '',
    })
    setDialogOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.sessionDate || !form.sessionType || !form.duration) {
      toast.error('Date, type, and duration are required')
      return
    }

    setSubmitting(true)
    try {
      const body = {
        sessionDate: form.sessionDate,
        sessionType: form.sessionType,
        duration: parseInt(form.duration),
        location: form.location,
        coach: form.coach || null,
        description: form.description || null,
      }

      const url = editingSession ? `/api/training/${editingSession.id}` : '/api/training'
      const method = editingSession ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()

      if (json.success) {
        toast.success(editingSession ? 'Training session updated successfully' : 'Training session created successfully')
        setDialogOpen(false)
        fetchSessions()
      } else {
        toast.error(json.error || 'Something went wrong')
      }
    } catch {
      toast.error('Failed to save training session')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/training/${deleteId}`, { method: 'DELETE' })
      const json = await res.json()
      if (json.success) {
        toast.success('Training session deleted successfully')
        setDeleteId(null)
        fetchSessions()
      } else {
        toast.error(json.error || 'Failed to delete training session')
      }
    } catch {
      toast.error('Failed to delete training session')
    } finally {
      setDeleting(false)
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  }

  function isUpcoming(dateStr: string) {
    return new Date(dateStr) >= new Date()
  }

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Training Sessions</h2>
          <p className="text-sm text-muted-foreground">{sessions.length} session{sessions.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Session
        </Button>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground text-sm">No training sessions scheduled</p>
            <p className="text-muted-foreground text-xs mt-1">Add a new training session to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const upcoming = isUpcoming(session.sessionDate)
            return (
              <Card key={session.id} className={`border-0 shadow-sm mcfc-card-hover ${upcoming ? 'ring-1 ring-primary/20' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Date & Time */}
                    <div className="flex-shrink-0 sm:w-32 text-center">
                      <p className="text-sm font-semibold">{formatDate(session.sessionDate)}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatTime(session.sessionDate)}</p>
                      {upcoming && (
                        <Badge variant="secondary" className="text-xs mt-2 bg-primary/10 text-primary">Upcoming</Badge>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="hidden sm:block w-px self-stretch bg-border" />

                    {/* Session Details */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-lg">{getSessionTypeIcon(session.sessionType)}</span>
                        <h3 className="font-semibold text-sm">{session.sessionType}</h3>
                        <Badge variant="secondary" className={`text-xs ${getSessionTypeColor(session.sessionType)}`}>
                          {session.duration} min
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {session.location}
                        </span>
                        {session.coach && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {session.coach}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {session.trainingAttendance.length} attending
                        </span>
                      </div>
                      {session.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{session.description}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 flex-shrink-0 self-start">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(session)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(session.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingSession ? 'Edit Session' : 'New Training Session'}</DialogTitle>
            <DialogDescription>
              Define the training session details and schedule.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sessionDate">Date *</Label>
                <Input
                  id="sessionDate"
                  type="date"
                  value={form.sessionDate}
                  onChange={(e) => setForm({ ...form, sessionDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sessionType">Type *</Label>
                <Select value={form.sessionType} onValueChange={(v) => setForm({ ...form, sessionType: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {SESSION_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (min) *</Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coach">Coach</Label>
                <Input
                  id="coach"
                  value={form.coach}
                  onChange={(e) => setForm({ ...form, coach: e.target.value })}
                  placeholder="Coach name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Training ground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Session details..."
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : editingSession ? 'Update Session' : 'Create Session'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Training Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this training session? This action cannot be undone and will also remove all associated attendance records.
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
