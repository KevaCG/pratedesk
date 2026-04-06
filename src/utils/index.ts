import { clsx, type ClassValue } from 'clsx'
import type { TicketPriority, TicketStatus, TicketType } from '@/types'

// ── CSS CLASS MERGING ─────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// ── TICKET DISPLAY HELPERS ────────────────────────────────────────────────────

export const TICKET_TYPE_LABELS: Record<TicketType, string> = {
  implementation: 'Implementación',
  support: 'Soporte',
  infrastructure: 'Infraestructura',
  bug: 'Bug',
}

export const TICKET_TYPE_COLORS: Record<TicketType, string> = {
  implementation: 'badge-blue',
  support: 'badge-red',
  infrastructure: 'badge-teal',
  bug: 'badge-amber',
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  backlog: 'Backlog',
  todo: 'Por hacer',
  in_progress: 'En progreso',
  in_review: 'En revisión',
  done: 'Completado',
}

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = {
  backlog: '#888780',
  todo: '#a0a0ab',
  in_progress: '#4f7cff',
  in_review: '#a855f7',
  done: '#22c55e',
}

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
}

export const TICKET_PRIORITY_COLORS: Record<TicketPriority, string> = {
  critical: '#ef4444',
  high: '#f59e0b',
  medium: '#4f7cff',
  low: '#5a5a65',
}

// ── DATE HELPERS ──────────────────────────────────────────────────────────────

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1) return 'ahora mismo'
  if (diffMin < 60) return `hace ${diffMin} min`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return `hace ${diffH}h`
  const diffD = Math.floor(diffH / 24)
  if (diffD < 7) return `hace ${diffD}d`
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ── AVATAR HELPERS ────────────────────────────────────────────────────────────

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = [
  '#4f7cff', '#22c55e', '#f59e0b', '#a855f7',
  '#14b8a6', '#ef4444', '#06b6d4', '#ec4899',
]

export function getAvatarColor(userId: string): string {
  const index = userId.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[index]
}

// ── SPRINT PROGRESS ───────────────────────────────────────────────────────────

export function getSprintProgress(total: number, completed: number): number {
  if (total === 0) return 0
  return Math.round((completed / total) * 100)
}
