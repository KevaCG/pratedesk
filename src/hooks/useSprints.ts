/**
 * @module useSprints
 * Hooks de React Query para consulta y mutación de sprints.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { sprintService } from '@/services/sprintService'
import { QUERY_KEYS } from '@/lib/queryKeys'
import type { CreateSprintForm } from '@/types'

/** Devuelve todos los sprints de un proyecto. */
export function useSprints(projectId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.sprints.list(projectId!),
    queryFn: () => sprintService.getByProject(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  })
}

/** Devuelve el sprint activo de un proyecto, si existe. */
export function useActiveSprint(projectId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.sprints.active(projectId!),
    queryFn: () => sprintService.getActive(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  })
}

/** Mutación para crear un nuevo sprint. */
export function useCreateSprint(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (form: CreateSprintForm) => sprintService.create(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sprints.list(projectId) })
      toast.success('Sprint creado')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al crear el sprint')
    },
  })
}

/** Mutación para activar un sprint. */
export function useActivateSprint(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => sprintService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sprints.list(projectId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sprints.active(projectId) })
      toast.success('Sprint activado')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al activar el sprint')
    },
  })
}
