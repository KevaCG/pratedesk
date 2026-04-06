/**
 * @module useDashboard
 * Hooks de React Query para las consultas del Dashboard principal.
 */

import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/services/dashboardService'
import { QUERY_KEYS } from '@/lib/queryKeys'

/** Devuelve las estadísticas globales (tickets abiertos, en progreso, resueltos hoy, en riesgo). */
export function useDashboardStats() {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard.stats(),
    queryFn: () => dashboardService.getStats(),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000, // refresco automático cada 5 minutos
  })
}

/** Devuelve los últimos tickets actualizados para la sección de actividad reciente. */
export function useDashboardActivity(limit = 10) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard.activity(),
    queryFn: () => dashboardService.getRecentActivity(limit),
    staleTime: 60_000,
  })
}
