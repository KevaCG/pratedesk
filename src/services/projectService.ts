/**
 * @module projectService
 * Operaciones CRUD sobre la tabla `projects` de Supabase.
 */

import { supabase } from '@/lib/supabase'
import { fromSupabaseError } from '@/lib/errors'
import type { Project } from '@/types'

/** Fragmento de select que incluye el conteo de tickets via relación. */
const PROJECT_SELECT = `
  *,
  team:teams(id, name, color, icon)
`

export const projectService = {
  /** Obtiene todos los proyectos accesibles para el usuario autenticado. */
  async getAll(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_SELECT)
      .order('name', { ascending: true })

    if (error) throw fromSupabaseError(error)
    return (data as Project[]) ?? []
  },

  /** Obtiene un proyecto por su ID. */
  async getById(id: string): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_SELECT)
      .eq('id', id)
      .single()

    if (error) throw fromSupabaseError(error)
    return data as Project
  },

  /** Obtiene los proyectos pertenecientes a un equipo específico. */
  async getByTeam(teamId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_SELECT)
      .eq('team_id', teamId)
      .order('name', { ascending: true })

    if (error) throw fromSupabaseError(error)
    return (data as Project[]) ?? []
  },
}
