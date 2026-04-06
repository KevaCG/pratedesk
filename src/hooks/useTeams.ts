/**
 * @module useTeams
 * Hooks de React Query para consulta de equipos y sus miembros.
 */

import { useQuery } from '@tanstack/react-query'
import { teamService } from '@/services/teamService'
import { QUERY_KEYS } from '@/lib/queryKeys'

/** Devuelve todos los equipos de la organización. */
export function useTeams() {
  return useQuery({
    queryKey: QUERY_KEYS.teams.list(),
    queryFn: () => teamService.getAll(),
    staleTime: 60_000,
  })
}

/** Devuelve un equipo específico con sus miembros. */
export function useTeam(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.teams.detail(id!),
    queryFn: () => teamService.getById(id!),
    enabled: !!id,
    staleTime: 60_000,
  })
}
