/**
 * @module SprintsPage
 * Vista de gestión de sprints por proyecto.
 * Conectada a Supabase via `useSprints` y `useActiveSprint`.
 */

import { Timer, CheckCircle, Circle, Play } from 'lucide-react'
import { useProjects } from '@/hooks/useProjects'
import { useSprints, useActiveSprint, useActivateSprint } from '@/hooks/useSprints'
import { useUIStore } from '@/store'
import { formatDate, getSprintProgress } from '@/utils'
import type { Sprint } from '@/types'

// ─── Sub-componente: tarjeta de sprint ───────────────────────────────────────

interface SprintCardProps {
  sprint: Sprint
  isActive: boolean
  onActivate?: (id: string) => void
}

function SprintCard({ sprint, isActive, onActivate }: SprintCardProps) {
  const progress = getSprintProgress(sprint.ticket_count ?? 0, sprint.completed_count ?? 0)

  const statusColor = {
    active: 'var(--c-green)',
    planning: 'var(--c-amber)',
    completed: 'var(--text3)',
  }[sprint.status]

  return (
    <div className="card p-4" style={{ marginBottom: 10 }}>
      <div className="flex items-start gap-3">
        {/* Icono de estado */}
        <div style={{ color: statusColor, marginTop: 2, flexShrink: 0 }}>
          {sprint.status === 'completed' ? <CheckCircle size={16} /> : sprint.status === 'active' ? <Play size={16} /> : <Circle size={16} />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
              {sprint.name}
            </span>
            {isActive && (
              <span
                className="rounded-full"
                style={{ fontSize: 9, fontWeight: 600, padding: '2px 7px', background: 'var(--c-green-dim)', color: 'var(--c-green)', textTransform: 'uppercase', letterSpacing: '0.4px' }}
              >
                Activo
              </span>
            )}
          </div>

          {sprint.goal && (
            <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{sprint.goal}</p>
          )}

          <div className="flex items-center gap-3 mt-2">
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>
              {formatDate(sprint.start_date)} → {formatDate(sprint.end_date)}
            </span>
            {(sprint.ticket_count ?? 0) > 0 && (
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                {sprint.completed_count ?? 0}/{sprint.ticket_count} tickets
              </span>
            )}
          </div>

          {/* Barra de progreso */}
          {(sprint.ticket_count ?? 0) > 0 && (
            <div style={{ marginTop: 8, height: 3, background: 'var(--bg4)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: statusColor, transition: 'width .3s' }} />
            </div>
          )}
        </div>

        {/* Acción */}
        {sprint.status === 'planning' && onActivate && (
          <button
            className="btn btn-ghost"
            style={{ fontSize: 11 }}
            onClick={() => onActivate(sprint.id)}
          >
            <Play size={12} />
            Activar
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

/** Vista de sprints con selector de proyecto, sprint activo destacado y lista completa. */
export function SprintsPage() {
  const { data: projects } = useProjects()
  const { activeProjectId, setActiveProjectId } = useUIStore()

  const selectedProject = activeProjectId ?? projects?.[0]?.id ?? null
  const { data: sprints, isLoading } = useSprints(selectedProject)
  const { data: activeSprint } = useActiveSprint(selectedProject)
  const { mutate: activate } = useActivateSprint(selectedProject ?? '')

  return (
    <div style={{ padding: '24px 28px', maxWidth: 760 }}>
      {/* Encabezado */}
      <div className="flex items-center gap-3" style={{ marginBottom: 24 }}>
        <Timer size={20} style={{ color: 'var(--text3)' }} />
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Sprints</h1>
        {projects && (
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
        )}
      </div>

      {/* Lista */}
      {isLoading ? (
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>Cargando sprints…</p>
      ) : !sprints?.length ? (
        <div
          className="card flex items-center justify-center"
          style={{ padding: 40 }}
        >
          <p style={{ fontSize: 12, color: 'var(--text3)' }}>
            No hay sprints para este proyecto. Crea el primero desde el SQL Editor o la próxima iteración del UI.
          </p>
        </div>
      ) : (
        sprints.map((sprint) => (
          <SprintCard
            key={sprint.id}
            sprint={sprint}
            isActive={sprint.id === activeSprint?.id}
            onActivate={sprint.status === 'planning' ? activate : undefined}
          />
        ))
      )}
    </div>
  )
}
