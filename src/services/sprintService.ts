/**
 * @module sprintService
 * Operaciones CRUD sobre la tabla `sprints` de Supabase.
 */

import { supabase } from '@/lib/supabase'
import { fromSupabaseError } from '@/lib/errors'
import type { Sprint, CreateSprintForm } from '@/types'

export const sprintService = {
  /** Obtiene todos los sprints de un proyecto, ordenados por fecha de inicio. */
  async getByProject(projectId: string): Promise<Sprint[]> {
    const { data, error } = await supabase
      .from('sprints')
      .select('*')
      .eq('project_id', projectId)
      .order('start_date', { ascending: false })

    if (error) throw fromSupabaseError(error)
    return (data as Sprint[]) ?? []
  },

  /** Obtiene el sprint activo de un proyecto, si existe. */
  async getActive(projectId: string): Promise<Sprint | null> {
    const { data, error } = await supabase
      .from('sprints')
      .select('*')
      .eq('project_id', projectId)
      .eq('status', 'active')
      .single()

    if (error?.code === 'PGRST116') return null
    if (error) throw fromSupabaseError(error)
    return data as Sprint
  },

  /** Crea un nuevo sprint. */
  async create(form: CreateSprintForm): Promise<Sprint> {
    const { data, error } = await supabase
      .from('sprints')
      .insert({
        name: form.name,
        goal: form.goal ?? null,
        start_date: form.start_date,
        end_date: form.end_date,
        project_id: form.project_id,
        status: 'planning',
      })
      .select()
      .single()

    if (error) throw fromSupabaseError(error)
    return data as Sprint
  },

  /**
   * Activa un sprint (cambia su estado a `active`).
   * Solo puede haber un sprint activo por proyecto.
   */
  async activate(id: string): Promise<void> {
    const { error } = await supabase
      .from('sprints')
      .update({ status: 'active' })
      .eq('id', id)

    if (error) throw fromSupabaseError(error)
  },

  /** Cierra un sprint marcándolo como `completed`. */
  async complete(id: string): Promise<void> {
    const { error } = await supabase
      .from('sprints')
      .update({ status: 'completed' })
      .eq('id', id)

    if (error) throw fromSupabaseError(error)
  },
}
