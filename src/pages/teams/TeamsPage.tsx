/**
 * @module TeamsPage
 * Vista de equipos de la organización con sus miembros.
 * Conectada a Supabase via `useTeams`.
 */

import { Users } from 'lucide-react'
import { useTeams } from '@/hooks/useTeams'
import { getInitials, getAvatarColor } from '@/utils'
import type { Team } from '@/types'

// ─── Sub-componente: tarjeta de equipo ───────────────────────────────────────

function TeamCard({ team }: { team: Team }) {
  return (
    <div className="card p-5">
      {/* Cabecera */}
      <div className="flex items-center gap-3" style={{ marginBottom: 14 }}>
        <div
          className="flex items-center justify-center rounded-lg flex-shrink-0"
          style={{ width: 36, height: 36, background: team.color, opacity: 0.9 }}
        >
          <Users size={16} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>{team.name}</div>
          {team.description && (
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>{team.description}</div>
          )}
        </div>
        <span
          className="ml-auto rounded-full"
          style={{ fontSize: 10, padding: '2px 8px', background: 'var(--bg3)', color: 'var(--text3)' }}
        >
          {team.members?.length ?? 0} miembro{team.members?.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Miembros */}
      {team.members && team.members.length > 0 ? (
        <div className="flex flex-col gap-2">
          {team.members.map((member) => (
            <div key={member.id} className="flex items-center gap-2.5">
              {member.avatar_url ? (
                <img
                  src={member.avatar_url}
                  alt={member.full_name}
                  style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div
                  className="flex items-center justify-center rounded-full text-white font-semibold flex-shrink-0"
                  style={{ width: 24, height: 24, background: getAvatarColor(member.id), fontSize: 9 }}
                >
                  {getInitials(member.full_name)}
                </div>
              )}
              <span style={{ fontSize: 12, color: 'var(--text)' }}>{member.full_name}</span>
              <span style={{ fontSize: 10, color: 'var(--text3)', marginLeft: 'auto' }}>{member.role}</span>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: 11, color: 'var(--text3)' }}>Sin miembros asignados.</p>
      )}
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

/** Vista de equipos de la organización con listado de miembros. */
export function TeamsPage() {
  const { data: teams, isLoading, isError } = useTeams()

  return (
    <div style={{ padding: '24px 28px' }}>
      <div className="flex items-center gap-2" style={{ marginBottom: 24 }}>
        <Users size={20} style={{ color: 'var(--text3)' }} />
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Equipos</h1>
        <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 4 }}>
          {!isLoading && `${teams?.length ?? 0} equipo${teams?.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {isLoading ? (
        <p style={{ fontSize: 12, color: 'var(--text3)' }}>Cargando equipos…</p>
      ) : isError ? (
        <p style={{ fontSize: 12, color: 'var(--c-red)' }}>
          Error al cargar los equipos. Verifica tu conexión a Supabase.
        </p>
      ) : !teams?.length ? (
        <div className="card flex items-center justify-center" style={{ padding: 40 }}>
          <p style={{ fontSize: 12, color: 'var(--text3)' }}>
            No hay equipos. Ejecuta el seed.sql para crear los equipos de ejemplo.
          </p>
        </div>
      ) : (
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {teams.map((team) => <TeamCard key={team.id} team={team} />)}
        </div>
      )}
    </div>
  )
}
