/**
 * @module KanbanPage
 * Vista de tablero Kanban agrupado por estado de ticket.
 * Usa `useKanbanTickets` conectado a Supabase; soportará drag & drop
 * con dnd-kit en una iteración posterior.
 */

import { useUIStore } from '@/store'
import { useKanbanTickets } from '@/hooks/useTickets'
import { useProjects } from '@/hooks/useProjects'
import { TICKET_STATUS_LABELS, TICKET_STATUS_COLORS, TICKET_PRIORITY_COLORS } from '@/utils'
import type { Ticket, TicketStatus } from '@/types'

/** Columnas del tablero en el orden visual deseado. */
const COLUMNS: TicketStatus[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done']

// ─── Sub-componente: tarjeta de ticket ───────────────────────────────────────

interface TicketCardProps {
  ticket: Ticket
  onClick: () => void
}

function TicketCard({ ticket, onClick }: TicketCardProps) {
  return (
    <div
      className="card cursor-pointer"
      style={{ padding: '10px 12px', marginBottom: 6, transition: 'border-color .15s' }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
      onClick={onClick}
    >
      <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'monospace', marginBottom: 4 }}>
        {ticket.ticket_key}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.4, marginBottom: 8 }}>
        {ticket.title}
      </div>
      <div className="flex items-center gap-1.5">
        <div
          className="rounded-full"
          style={{ width: 6, height: 6, background: TICKET_PRIORITY_COLORS[ticket.priority], flexShrink: 0 }}
          title={ticket.priority}
        />
        {ticket.assignee && (
          <span style={{ fontSize: 10, color: 'var(--text3)' }}>
            {ticket.assignee.full_name.split(' ')[0]}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

/** Tablero Kanban con columnas por estado, conectado a Supabase. */
export function KanbanPage() {
  const { data: projects, isLoading: loadingProjects } = useProjects()
  const { activeProjectId, setActiveProjectId, openTicketDetail } = useUIStore()

  const selectedProject = activeProjectId ?? projects?.[0]?.id ?? null
  const { data: tickets, isLoading: loadingTickets } = useKanbanTickets(selectedProject ?? '')

  const ticketsByStatus = COLUMNS.reduce<Record<TicketStatus, Ticket[]>>(
    (acc, col) => {
      acc[col] = tickets?.filter((t) => t.status === col) ?? []
      return acc
    },
    {} as Record<TicketStatus, Ticket[]>
  )

  if (loadingProjects) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>Cargando proyectos…</p>
      </div>
    )
  }

  if (!projects?.length) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>
          No hay proyectos. Crea un proyecto en Supabase primero.
        </p>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px 24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Encabezado con selector de proyecto */}
      <div className="flex items-center gap-3" style={{ marginBottom: 20, flexShrink: 0 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Board Kanban</h1>
        <select
          className="form-input ml-auto"
          style={{ width: 'auto', fontSize: 12 }}
          value={selectedProject ?? ''}
          onChange={(e) => setActiveProjectId(e.target.value)}
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Columnas */}
      <div
        className="flex gap-3 flex-1 overflow-x-auto"
        style={{ alignItems: 'flex-start', paddingBottom: 16 }}
      >
        {COLUMNS.map((col) => (
          <div
            key={col}
            style={{ minWidth: 240, width: 240, flexShrink: 0 }}
          >
            {/* Encabezado columna */}
            <div
              className="flex items-center gap-2"
              style={{ marginBottom: 10, padding: '0 2px' }}
            >
              <div
                className="rounded-full"
                style={{ width: 7, height: 7, background: TICKET_STATUS_COLORS[col], flexShrink: 0 }}
              />
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)' }}>
                {TICKET_STATUS_LABELS[col]}
              </span>
              <span
                className="ml-auto text-center rounded-full"
                style={{
                  fontSize: 10,
                  color: 'var(--text3)',
                  background: 'var(--bg3)',
                  minWidth: 18,
                  padding: '1px 5px',
                }}
              >
                {ticketsByStatus[col].length}
              </span>
            </div>

            {/* Tarjetas */}
            <div style={{ minHeight: 60 }}>
              {loadingTickets ? (
                <div style={{ height: 60, background: 'var(--bg2)', borderRadius: 6, border: '1px solid var(--border)' }} />
              ) : ticketsByStatus[col].length === 0 ? (
                <div
                  style={{
                    height: 60,
                    border: '1.5px dashed var(--border)',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    color: 'var(--text3)',
                  }}
                >
                  Sin tickets
                </div>
              ) : (
                ticketsByStatus[col].map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    onClick={() => openTicketDetail(ticket)}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
