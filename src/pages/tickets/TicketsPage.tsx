/**
 * @module TicketsPage
 * Vista de lista de tickets con filtros por tipo, estado y prioridad.
 * Conectada a Supabase via el hook `useTickets` con soporte de filtros reactivos.
 */

import { Search } from 'lucide-react'
import { useUIStore } from '@/store'
import { useTickets } from '@/hooks/useTickets'
import {
  TICKET_TYPE_LABELS,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_COLORS,
  TICKET_PRIORITY_COLORS,
  formatRelativeTime,
  cn,
} from '@/utils'
import type { TicketType, TicketStatus, TicketPriority } from '@/types'

const STATUS_OPTIONS: Array<{ value: TicketStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'backlog', label: 'Backlog' },
  { value: 'todo', label: 'Por hacer' },
  { value: 'in_progress', label: 'En progreso' },
  { value: 'in_review', label: 'En revisión' },
  { value: 'done', label: 'Completado' },
]

const PRIORITY_OPTIONS: Array<{ value: TicketPriority | 'all'; label: string }> = [
  { value: 'all', label: 'Todas las prioridades' },
  { value: 'critical', label: 'Crítica' },
  { value: 'high', label: 'Alta' },
  { value: 'medium', label: 'Media' },
  { value: 'low', label: 'Baja' },
]

const TYPE_OPTIONS: Array<{ value: TicketType | 'all'; label: string }> = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'implementation', label: 'Implementación' },
  { value: 'support', label: 'Soporte' },
  { value: 'infrastructure', label: 'Infraestructura' },
  { value: 'bug', label: 'Bug' },
]

/** Página de listado de tickets con búsqueda y filtros. */
export function TicketsPage() {
  const { ticketFilters, setTicketFilters, openTicketDetail, openNewTicket } = useUIStore()
  const { data: tickets, isLoading, isError } = useTickets(ticketFilters)

  return (
    <div style={{ padding: '24px 28px' }}>
      {/* Encabezado */}
      <div className="flex items-center gap-3" style={{ marginBottom: 20 }}>
        <div className="flex-1">
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
            Tickets
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text3)' }}>
            {isLoading ? 'Cargando…' : `${tickets?.length ?? 0} ticket${tickets?.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNewTicket}>
          Nuevo ticket
        </button>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        {/* Búsqueda */}
        <div className="flex items-center gap-2 form-input" style={{ padding: '6px 10px', width: 240 }}>
          <Search size={13} style={{ color: 'var(--text3)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Buscar tickets…"
            value={ticketFilters.search ?? ''}
            onChange={(e) => setTicketFilters({ search: e.target.value })}
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 12, width: '100%' }}
          />
        </div>

        <select
          className="form-input"
          style={{ width: 'auto', fontSize: 12 }}
          value={ticketFilters.status ?? 'all'}
          onChange={(e) => setTicketFilters({ status: e.target.value as TicketStatus | 'all' })}
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <select
          className="form-input"
          style={{ width: 'auto', fontSize: 12 }}
          value={ticketFilters.priority ?? 'all'}
          onChange={(e) => setTicketFilters({ priority: e.target.value as TicketPriority | 'all' })}
        >
          {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <select
          className="form-input"
          style={{ width: 'auto', fontSize: 12 }}
          value={ticketFilters.type ?? 'all'}
          onChange={(e) => setTicketFilters({ type: e.target.value as TicketType | 'all' })}
        >
          {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Tabla */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Encabezado tabla */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: '90px 1fr 100px 90px 90px 120px',
            padding: '8px 16px',
            borderBottom: '1px solid var(--border)',
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            color: 'var(--text3)',
          }}
        >
          <span>Clave</span>
          <span>Título</span>
          <span>Estado</span>
          <span>Prioridad</span>
          <span>Tipo</span>
          <span>Actualizado</span>
        </div>

        {/* Filas */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <p style={{ fontSize: 12, color: 'var(--text3)' }}>Cargando tickets…</p>
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center py-16">
            <p style={{ fontSize: 12, color: 'var(--c-red)' }}>
              Error al cargar tickets. Verifica tu conexión a Supabase.
            </p>
          </div>
        ) : !tickets?.length ? (
          <div className="flex items-center justify-center py-16">
            <p style={{ fontSize: 12, color: 'var(--text3)' }}>
              No se encontraron tickets con los filtros actuales.
            </p>
          </div>
        ) : (
          tickets.map((ticket, i) => (
            <div
              key={ticket.id}
              className={cn('grid cursor-pointer')}
              style={{
                gridTemplateColumns: '90px 1fr 100px 90px 90px 120px',
                padding: '10px 16px',
                borderBottom: i < tickets.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
                transition: 'background .1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              onClick={() => openTicketDetail(ticket)}
            >
              <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'monospace' }}>
                {ticket.ticket_key}
              </span>
              <span className="truncate" style={{ fontSize: 13, color: 'var(--text)' }}>
                {ticket.title}
              </span>
              <span style={{ fontSize: 11, color: TICKET_STATUS_COLORS[ticket.status] }}>
                {TICKET_STATUS_LABELS[ticket.status]}
              </span>
              <span style={{ fontSize: 11, color: TICKET_PRIORITY_COLORS[ticket.priority] }}>
                {TICKET_PRIORITY_LABELS[ticket.priority]}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                {TICKET_TYPE_LABELS[ticket.type]}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                {formatRelativeTime(ticket.updated_at)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
