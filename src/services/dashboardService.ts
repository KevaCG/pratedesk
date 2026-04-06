/**
 * @module dashboardService
 * Consultas agregadas para el Dashboard principal de PraDesk.
 * Estas consultas se conectarán a Supabase vía RPC o queries directas
 * una vez que la base de datos esté configurada.
 */

import { supabase } from '@/lib/supabase'
import { fromSupabaseError } from '@/lib/errors'
import type { DashboardStats } from '@/types'

/** Elemento de actividad reciente para el Dashboard. */
export interface ActivityItem {
  id: string
  ticket_key: string
  title: string
  status: string
  priority: string
  updated_at: string
  assignee: { id: string; full_name: string; avatar_url: string | null } | null
  project: { id: string; name: string; key: string; color: string } | null
}

export const dashboardService = {
  /**
   * Obtiene las estadísticas principales del dashboard:
   * tickets abiertos, en progreso, resueltos hoy y en riesgo de SLA.
   */
  async getStats(): Promise<DashboardStats> {
    const today = new Date().toISOString().split('T')[0]

    const [open, inProgress, resolvedToday, atRisk] = await Promise.all([
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', ['backlog', 'todo']),

      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', ['in_progress', 'in_review']),

      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'done')
        .gte('updated_at', `${today}T00:00:00.000Z`),

      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', ['backlog', 'todo', 'in_progress'])
        .lte('due_date', today)
        .not('due_date', 'is', null),
    ])

    if (open.error) throw fromSupabaseError(open.error)
    if (inProgress.error) throw fromSupabaseError(inProgress.error)
    if (resolvedToday.error) throw fromSupabaseError(resolvedToday.error)
    if (atRisk.error) throw fromSupabaseError(atRisk.error)

    return {
      open_tickets: open.count ?? 0,
      in_progress: inProgress.count ?? 0,
      resolved_today: resolvedToday.count ?? 0,
      sla_at_risk: atRisk.count ?? 0,
    }
  },

  /**
   * Obtiene los últimos tickets actualizados para la sección de actividad reciente.
   * @param limit Número máximo de tickets a retornar (por defecto 10)
   */
  async getRecentActivity(limit = 10): Promise<ActivityItem[]> {
    const { data, error } = await supabase
      .from('tickets')
      .select(`
        id, ticket_key, title, status, priority, updated_at,
        assignee:profiles!tickets_assignee_id_fkey(id, full_name, avatar_url),
        project:projects(id, name, key, color)
      `)
      .order('updated_at', { ascending: false })
      .limit(limit)

    if (error) throw fromSupabaseError(error)
    return data ?? []
  },
}
