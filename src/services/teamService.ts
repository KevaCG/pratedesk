/**
 * @module teamService
 * Operaciones de consulta sobre la tabla `teams` de Supabase.
 */

import { supabase } from '@/lib/supabase'
import { fromSupabaseError } from '@/lib/errors'
import type { Team } from '@/types'

/** Select con miembros anidados desde profiles. */
const TEAM_SELECT = `
  *,
  members:profiles(id, full_name, avatar_url, email, role)
`

export const teamService = {
  /** Obtiene todos los equipos de la organización del usuario activo. */
  async getAll(): Promise<Team[]> {
    const { data, error } = await supabase
      .from('teams')
      .select(TEAM_SELECT)
      .order('name', { ascending: true })

    if (error) throw fromSupabaseError(error)
    return (data as Team[]) ?? []
  },

  /** Obtiene un equipo por su ID incluyendo sus miembros. */
  async getById(id: string): Promise<Team> {
    const { data, error } = await supabase
      .from('teams')
      .select(TEAM_SELECT)
      .eq('id', id)
      .single()

    if (error) throw fromSupabaseError(error)
    return data as Team
  },
}
