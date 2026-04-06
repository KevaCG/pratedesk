// =============================================================================
// AUTO-GENERATED — regenerar con:
//   npx supabase gen types typescript --project-id TU_PROJECT_ID > src/lib/database.types.ts
// =============================================================================

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url: string | null
          role: string
          team_id: string | null
          organization_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          avatar_url?: string | null
          role?: string
          team_id?: string | null
          organization_id: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string | null
          role?: string
          team_id?: string | null
          organization_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'profiles_team_id_fkey'
            columns: ['team_id']
            isOneToOne: false
            referencedRelation: 'teams'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'profiles_organization_id_fkey'
            columns: ['organization_id']
            isOneToOne: false
            referencedRelation: 'organizations'
            referencedColumns: ['id']
          },
        ]
      }
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          id: string
          name: string
          description: string | null
          color: string
          icon: string
          organization_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          color?: string
          icon?: string
          organization_id: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          color?: string
          icon?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'teams_organization_id_fkey'
            columns: ['organization_id']
            isOneToOne: false
            referencedRelation: 'organizations'
            referencedColumns: ['id']
          },
        ]
      }
      projects: {
        Row: {
          id: string
          name: string
          key: string
          description: string | null
          color: string
          team_id: string
          organization_id: string
          ticket_counter: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          key: string
          description?: string | null
          color?: string
          team_id: string
          organization_id: string
          ticket_counter?: number
        }
        Update: {
          id?: string
          name?: string
          key?: string
          description?: string | null
          color?: string
          team_id?: string
          organization_id?: string
          ticket_counter?: number
        }
        Relationships: [
          {
            foreignKeyName: 'projects_team_id_fkey'
            columns: ['team_id']
            isOneToOne: false
            referencedRelation: 'teams'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'projects_organization_id_fkey'
            columns: ['organization_id']
            isOneToOne: false
            referencedRelation: 'organizations'
            referencedColumns: ['id']
          },
        ]
      }
      sprints: {
        Row: {
          id: string
          name: string
          goal: string | null
          status: string
          start_date: string
          end_date: string
          project_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          goal?: string | null
          status?: string
          start_date: string
          end_date: string
          project_id: string
        }
        Update: {
          id?: string
          name?: string
          goal?: string | null
          status?: string
          start_date?: string
          end_date?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'sprints_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
        ]
      }
      tickets: {
        Row: {
          id: string
          ticket_number: number
          ticket_key: string
          title: string
          description: string | null
          type: string
          status: string
          priority: string
          project_id: string
          sprint_id: string | null
          assignee_id: string | null
          reporter_id: string
          team_id: string | null
          due_date: string | null
          estimated_hours: number | null
          logged_hours: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ticket_number?: number
          ticket_key?: string
          title: string
          description?: string | null
          type: string
          status?: string
          priority: string
          project_id: string
          sprint_id?: string | null
          assignee_id?: string | null
          reporter_id: string
          team_id?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          logged_hours?: number | null
        }
        Update: {
          id?: string
          ticket_number?: number
          ticket_key?: string
          title?: string
          description?: string | null
          type?: string
          status?: string
          priority?: string
          project_id?: string
          sprint_id?: string | null
          assignee_id?: string | null
          reporter_id?: string
          team_id?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          logged_hours?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tickets_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tickets_sprint_id_fkey'
            columns: ['sprint_id']
            isOneToOne: false
            referencedRelation: 'sprints'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tickets_assignee_id_fkey'
            columns: ['assignee_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tickets_reporter_id_fkey'
            columns: ['reporter_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'tickets_team_id_fkey'
            columns: ['team_id']
            isOneToOne: false
            referencedRelation: 'teams'
            referencedColumns: ['id']
          },
        ]
      }
      comments: {
        Row: {
          id: string
          ticket_id: string
          user_id: string
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          user_id: string
          content: string
        }
        Update: {
          id?: string
          ticket_id?: string
          user_id?: string
          content?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comments_ticket_id_fkey'
            columns: ['ticket_id']
            isOneToOne: false
            referencedRelation: 'tickets'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'comments_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      attachments: {
        Row: {
          id: string
          ticket_id: string
          user_id: string
          file_name: string
          file_size: number
          file_type: string
          mime_type: string
          storage_path: string
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          user_id: string
          file_name: string
          file_size: number
          file_type: string
          mime_type: string
          storage_path: string
        }
        Update: {
          id?: string
          ticket_id?: string
          user_id?: string
          file_name?: string
          file_size?: number
          file_type?: string
          mime_type?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: 'attachments_ticket_id_fkey'
            columns: ['ticket_id']
            isOneToOne: false
            referencedRelation: 'tickets'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attachments_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      ticket_history: {
        Row: {
          id: string
          ticket_id: string
          user_id: string
          field_changed: string
          old_value: string | null
          new_value: string | null
          created_at: string
        }
        Insert: {
          id?: string
          ticket_id: string
          user_id: string
          field_changed: string
          old_value?: string | null
          new_value?: string | null
        }
        Update: {
          id?: string
          field_changed?: string
          old_value?: string | null
          new_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'ticket_history_ticket_id_fkey'
            columns: ['ticket_id']
            isOneToOne: false
            referencedRelation: 'tickets'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ticket_history_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_org: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Tipo auxiliar requerido por @supabase/supabase-js v2.43+
export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database['public']['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database['public']['Tables']
    ? Database['public']['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never
