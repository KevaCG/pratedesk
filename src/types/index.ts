// ─── ENUMS ────────────────────────────────────────────────────────────────────

export type TicketType = 'implementation' | 'support' | 'infrastructure' | 'bug'
export type TicketStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done'
export type TicketPriority = 'critical' | 'high' | 'medium' | 'low'
export type UserRole = 'admin' | 'manager' | 'developer' | 'viewer'
export type AttachmentType = 'image' | 'pdf' | 'word' | 'excel' | 'other'

// ─── CORE ENTITIES ────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  team_id?: string
  created_at: string
}

export interface Team {
  id: string
  name: string
  description?: string
  color: string
  icon: string
  organization_id: string
  created_at: string
  members?: User[]
  ticket_count?: number
}

export interface Project {
  id: string
  name: string
  key: string           // e.g. "PRD", "SUP", "INF"
  description?: string
  color: string
  team_id: string
  organization_id: string
  created_at: string
}

export interface Sprint {
  id: string
  name: string
  goal?: string
  status: 'planning' | 'active' | 'completed'
  start_date: string
  end_date: string
  project_id: string
  created_at: string
  ticket_count?: number
  completed_count?: number
}

export interface Ticket {
  id: string
  ticket_number: number
  ticket_key: string    // e.g. "PRD-090"
  title: string
  description?: string
  type: TicketType
  status: TicketStatus
  priority: TicketPriority
  project_id: string
  sprint_id?: string
  assignee_id?: string
  reporter_id: string
  team_id?: string
  due_date?: string
  estimated_hours?: number
  logged_hours?: number
  created_at: string
  updated_at: string
  // Joins
  assignee?: User
  reporter?: User
  project?: Project
  sprint?: Sprint
  attachments?: Attachment[]
  comments?: Comment[]
  history?: TicketHistory[]
}

export interface Comment {
  id: string
  ticket_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
  user?: User
}

export interface Attachment {
  id: string
  ticket_id: string
  user_id: string
  file_name: string
  file_size: number     // bytes, max 10MB = 10485760
  file_type: AttachmentType
  mime_type: string
  storage_path: string
  public_url?: string
  created_at: string
  user?: User
}

export interface TicketHistory {
  id: string
  ticket_id: string
  user_id: string
  field_changed: string
  old_value?: string
  new_value?: string
  created_at: string
  user?: User
}

// ─── UI / DERIVED TYPES ───────────────────────────────────────────────────────

export interface KanbanColumn {
  id: TicketStatus
  label: string
  color: string
  tickets: Ticket[]
}

export interface DashboardStats {
  open_tickets: number
  in_progress: number
  resolved_today: number
  sla_at_risk: number
}

export interface TicketFilters {
  search?: string
  type?: TicketType | 'all'
  status?: TicketStatus | 'all'
  priority?: TicketPriority | 'all'
  assignee_id?: string
  sprint_id?: string
  project_id?: string
}

export interface CreateTicketForm {
  title: string
  description?: string
  type: TicketType
  priority: TicketPriority
  assignee_id?: string
  sprint_id?: string
  project_id: string
  due_date?: string
  estimated_hours?: number
}

export interface CreateSprintForm {
  name: string
  goal?: string
  start_date: string
  end_date: string
  project_id: string
}
