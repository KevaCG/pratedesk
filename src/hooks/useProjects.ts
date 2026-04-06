/**
 * @module useProjects
 * Hooks de React Query para consulta de proyectos.
 * Envoltura tipada sobre `projectService` con manejo de caché automático.
 */

import { useQuery } from '@tanstack/react-query'
import { projectService } from '@/services/projectService'
import { QUERY_KEYS } from '@/lib/queryKeys'

/** Devuelve todos los proyectos accesibles para el usuario autenticado. */
export function useProjects() {
  return useQuery({
    queryKey: QUERY_KEYS.projects.list(),
    queryFn: () => projectService.getAll(),
    staleTime: 60_000,
  })
}

/** Devuelve un proyecto específico por su ID. */
export function useProject(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.projects.detail(id!),
    queryFn: () => projectService.getById(id!),
    enabled: !!id,
    staleTime: 60_000,
  })
}
