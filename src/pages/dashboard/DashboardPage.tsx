/**
 * @module DashboardPage
 * Vista principal con estadísticas globales y actividad reciente.
 * Los datos se obtienen desde Supabase via `useDashboardStats` y `useDashboardActivity`.
 */

import { Activity, Ticket, Clock, AlertTriangle } from 'lucide-react'
import { useDashboardStats, useDashboardActivity } from '@/hooks/useDashboard'
import type { ActivityItem } from '@/services/dashboardService'
import {
  formatRelativeTime,
  TICKET_STATUS_COLORS,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
} from '@/utils'
import type { TicketStatus, TicketPriority } from '@/types'

// ─── Sub-componentes ──────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  value: number | string
  icon: React.ReactNode
  accent: string
  loading?: boolean
}

function StatCard({ label, value, icon, accent, loading }: StatCardProps) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div
        className="flex items-center justify-center rounded-lg flex-shrink-0"
        style={{ width: 40, height: 40, background: accent, opacity: 0.9 }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>
          {loading ? '—' : value}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{label}</div>
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

/** Dashboard principal de PraDesk con estadísticas en tiempo real y actividad reciente. */
export function DashboardPage() {
  const { data: stats, isLoading: loadingStats } = useDashboardStats()
  const { data: activity, isLoading: loadingActivity } = useDashboardActivity(8)

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1100 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>
          Vista general del estado actual de los tickets
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: 28 }}>
        <StatCard
          label="Tickets abiertos"
          value={stats?.open_tickets ?? 0}
          icon={<Ticket size={18} color="#fff" />}
          accent="var(--accent)"
          loading={loadingStats}
        />
        <StatCard
          label="En progreso"
          value={stats?.in_progress ?? 0}
          icon={<Activity size={18} color="#fff" />}
          accent="var(--c-purple)"
          loading={loadingStats}
        />
        <StatCard
          label="Resueltos hoy"
          value={stats?.resolved_today ?? 0}
          icon={<Clock size={18} color="#fff" />}
          accent="var(--c-green)"
          loading={loadingStats}
        />
        <StatCard
          label="En riesgo de SLA"
          value={stats?.sla_at_risk ?? 0}
          icon={<AlertTriangle size={18} color="#fff" />}
          accent="var(--c-red)"
          loading={loadingStats}
        />
      </div>

      {/* Actividad reciente */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div
          className="flex items-center gap-2 px-5 py-3"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <Activity size={14} style={{ color: 'var(--text3)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
            Actividad reciente
          </span>
        </div>

        {loadingActivity ? (
          <div className="flex items-center justify-center py-12">
            <p style={{ fontSize: 12, color: 'var(--text3)' }}>Cargando actividad…</p>
          </div>
        ) : !activity?.length ? (
          <div className="flex items-center justify-center py-12">
            <p style={{ fontSize: 12, color: 'var(--text3)' }}>
              No hay actividad reciente. Crea tu primer ticket.
            </p>
          </div>
        ) : (
          <div>
            {(activity as ActivityItem[]).map((ticket, i) => (
              <div
                key={ticket.id}
                className="flex items-center gap-3 px-5 py-3"
                style={{
                  borderBottom: i < activity.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background .1s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Status dot */}
                <div
                  className="rounded-full flex-shrink-0"
                  style={{
                    width: 7,
                    height: 7,
                    background: TICKET_STATUS_COLORS[ticket.status as TicketStatus] ?? '#888',
                  }}
                />

                {/* Ticket key + title */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'monospace', flexShrink: 0 }}>
                      {ticket.ticket_key}
                    </span>
                    <span className="truncate" style={{ fontSize: 13, color: 'var(--text)' }}>
                      {ticket.title}
                    </span>
                  </div>
                </div>

                {/* Status badge */}
                <span style={{ fontSize: 10, color: 'var(--text3)', flexShrink: 0 }}>
                  {TICKET_STATUS_LABELS[ticket.status as TicketStatus] ?? ticket.status}
                </span>

                {/* Priority */}
                <span style={{ fontSize: 10, color: 'var(--text3)', flexShrink: 0 }}>
                  {TICKET_PRIORITY_LABELS[ticket.priority as TicketPriority] ?? ticket.priority}
                </span>

                {/* Time */}
                <span style={{ fontSize: 11, color: 'var(--text3)', flexShrink: 0 }}>
                  {formatRelativeTime(ticket.updated_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
