import { supabase } from '@/lib/supabase'
import type { Ticket, CreateTicketForm, TicketFilters, TicketStatus } from '@/types'

const TICKET_SELECT = `
  *,
  assignee:profiles!tickets_assignee_id_fkey(id, full_name, avatar_url, email),
  reporter:profiles!tickets_reporter_id_fkey(id, full_name, avatar_url, email),
  project:projects(id, name, key, color),
  sprint:sprints(id, name, status),
  attachments(id, file_name, file_size, file_type, mime_type, storage_path, created_at),
  comments(id, content, created_at, user:profiles(id, full_name, avatar_url))
`

export const ticketService = {
  // ── LIST ────────────────────────────────────────────────────────────────────
  async getAll(filters: TicketFilters = {}): Promise<Ticket[]> {
    let query = supabase
      .from('tickets')
      .select(TICKET_SELECT)
      .order('created_at', { ascending: false })

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,ticket_key.ilike.%${filters.search}%`)
    }
    if (filters.type && filters.type !== 'all') {
      query = query.eq('type', filters.type)
    }
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status)
    }
    if (filters.priority && filters.priority !== 'all') {
      query = query.eq('priority', filters.priority)
    }
    if (filters.assignee_id) {
      query = query.eq('assignee_id', filters.assignee_id)
    }
    if (filters.sprint_id) {
      query = query.eq('sprint_id', filters.sprint_id)
    }
    if (filters.project_id) {
      query = query.eq('project_id', filters.project_id)
    }

    const { data, error } = await query
    if (error) throw error
    return (data as Ticket[]) ?? []
  },

  // ── KANBAN (grouped by status) ──────────────────────────────────────────────
  async getByStatus(projectId: string, sprintId?: string): Promise<Ticket[]> {
    let query = supabase
      .from('tickets')
      .select(TICKET_SELECT)
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })

    if (sprintId) {
      query = query.eq('sprint_id', sprintId)
    } else {
      query = query.is('sprint_id', null)
    }

    const { data, error } = await query
    if (error) throw error
    return (data as Ticket[]) ?? []
  },

  // ── DETAIL ──────────────────────────────────────────────────────────────────
  async getById(id: string): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .select(`${TICKET_SELECT}, history:ticket_history(*, user:profiles(id, full_name))`)
      .eq('id', id)
      .single()

    if (error) throw error
    return data as Ticket
  },

  // ── CREATE ──────────────────────────────────────────────────────────────────
  async create(form: CreateTicketForm, reporterId: string): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .insert({
        title: form.title,
        description: form.description,
        type: form.type,
        status: 'backlog',
        priority: form.priority,
        project_id: form.project_id,
        sprint_id: form.sprint_id ?? null,
        assignee_id: form.assignee_id ?? null,
        reporter_id: reporterId,
        due_date: form.due_date ?? null,
        estimated_hours: form.estimated_hours ?? null,
      })
      .select(TICKET_SELECT)
      .single()

    if (error) throw error
    return data as Ticket
  },

  // ── UPDATE STATUS (Kanban drag) ──────────────────────────────────────────────
  async updateStatus(id: string, status: TicketStatus): Promise<void> {
    const { error } = await supabase
      .from('tickets')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error
  },

  // ── UPDATE (full patch) ──────────────────────────────────────────────────────
  async update(id: string, patch: Partial<Ticket>): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(TICKET_SELECT)
      .single()

    if (error) throw error
    return data as Ticket
  },

  // ── DELETE ──────────────────────────────────────────────────────────────────
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('tickets').delete().eq('id', id)
    if (error) throw error
  },
}
