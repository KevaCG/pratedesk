# Esquema de Base de Datos — PraDesk

Diagrama Entidad-Relación de las tablas en Supabase (PostgreSQL).

```mermaid
erDiagram
  organizations {
    uuid id PK
    text name
    text slug UK
    timestamptz created_at
  }

  profiles {
    uuid id PK "ref auth.users"
    text email
    text full_name
    text avatar_url
    text role "admin|manager|developer|viewer"
    uuid team_id FK
    uuid organization_id FK
    timestamptz created_at
    timestamptz updated_at
  }

  teams {
    uuid id PK
    text name
    text description
    text color
    text icon
    uuid organization_id FK
    timestamptz created_at
  }

  projects {
    uuid id PK
    text name
    text key "PRD, SUP, INF..."
    text description
    text color
    uuid team_id FK
    uuid organization_id FK
    int ticket_counter
    timestamptz created_at
  }

  sprints {
    uuid id PK
    text name
    text goal
    text status "planning|active|completed"
    date start_date
    date end_date
    uuid project_id FK
    timestamptz created_at
  }

  tickets {
    uuid id PK
    int ticket_number
    text ticket_key "PRD-001"
    text title
    text description
    text type "implementation|support|infrastructure|bug"
    text status "backlog|todo|in_progress|in_review|done"
    text priority "critical|high|medium|low"
    uuid project_id FK
    uuid sprint_id FK
    uuid assignee_id FK
    uuid reporter_id FK
    uuid team_id FK
    date due_date
    numeric estimated_hours
    numeric logged_hours
    timestamptz created_at
    timestamptz updated_at
  }

  comments {
    uuid id PK
    uuid ticket_id FK
    uuid user_id FK
    text content
    timestamptz created_at
    timestamptz updated_at
  }

  attachments {
    uuid id PK
    uuid ticket_id FK
    uuid user_id FK
    text file_name
    bigint file_size
    text file_type "image|pdf|word|excel|other"
    text mime_type
    text storage_path UK
    timestamptz created_at
  }

  ticket_history {
    uuid id PK
    uuid ticket_id FK
    uuid user_id FK
    text field_changed
    text old_value
    text new_value
    timestamptz created_at
  }

  organizations ||--o{ profiles : "tiene"
  organizations ||--o{ teams : "tiene"
  organizations ||--o{ projects : "tiene"
  teams ||--o{ profiles : "agrupa"
  teams ||--o{ projects : "posee"
  projects ||--o{ sprints : "contiene"
  projects ||--o{ tickets : "tiene"
  sprints ||--o{ tickets : "agrupa"
  profiles ||--o{ tickets : "asignado como assignee"
  profiles ||--o{ tickets : "crea como reporter"
  tickets ||--o{ comments : "tiene"
  tickets ||--o{ attachments : "tiene"
  tickets ||--o{ ticket_history : "registra"
  profiles ||--o{ comments : "escribe"
  profiles ||--o{ attachments : "sube"
```

## Notas sobre RLS (Row Level Security)

- Todas las tablas tienen RLS habilitado
- El acceso está filtrado por `organization_id` mediante la función `current_user_org()`
- Los usuarios solo ven datos de su organización
- Los tickets solo pueden ser eliminados por su `reporter_id`
- Los comentarios y adjuntos solo pueden ser modificados/eliminados por su `user_id`

## Triggers automáticos

| Trigger | Tabla | Acción |
|---------|-------|--------|
| `trg_ticket_number` | `tickets` | Auto-incrementa `ticket_number` y genera `ticket_key` |
| `trg_tickets_updated_at` | `tickets` | Actualiza `updated_at` en cada UPDATE |
| `trg_comments_updated_at` | `comments` | Actualiza `updated_at` en cada UPDATE |
| `trg_on_auth_user_created` | `auth.users` | Crea perfil automáticamente al registrar usuario |
| `trg_ticket_history` | `tickets` | Registra cambios de `status`, `assignee_id` y `priority` |
