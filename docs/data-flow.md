# Flujo de Datos — PraDesk

Diagrama del flujo de datos entre los componentes React, React Query y Supabase.

```mermaid
flowchart TD
  subgraph UI["🖥️ UI Layer"]
    Page["Page Component\neg. TicketsPage"]
    Modal["Modal / Panel\neg. NewTicketModal"]
  end

  subgraph Hooks["⚓ Hooks Layer"]
    UQ["useQuery\neg. useTickets()"]
    UM["useMutation\neg. useCreateTicket()"]
  end

  subgraph Cache["🗄️ React Query Cache"]
    direction LR
    CacheEntries["Cache entries\nkey → data\n\neg. ['tickets','list',{}]"]
    Invalidation["Invalidation\n→ refetch triggers"]
  end

  subgraph Services["⚙️ Services Layer"]
    SVC["ticketService\nprojectService\nsprintService\n..."]
  end

  subgraph Supabase["☁️ Supabase"]
    PostgREST["PostgREST API\n/rest/v1/"]
    RLS["Row Level Security\n(filters by org)"]
    PG[("PostgreSQL")]
    RT["Realtime\nWebSocket"]
  end

  %% Flujo de lectura (query)
  Page -->|"1. call hook"| UQ
  UQ -->|"2. check cache"| CacheEntries
  CacheEntries -->|"3a. cache HIT → return data"| Page
  CacheEntries -->|"3b. cache MISS / stale → fetch"| SVC
  SVC -->|"4. supabase.from().select()"| PostgREST
  PostgREST -->|"5. apply RLS"| RLS
  RLS -->|"6. query"| PG
  PG -->|"7. result set"| SVC
  SVC -->|"8. typed data"| CacheEntries
  CacheEntries -->|"9. return to component"| Page

  %% Flujo de escritura (mutation)
  Modal -->|"1. trigger mutation"| UM
  UM -->|"2. call service"| SVC
  SVC -->|"3. supabase.from().insert()"| PostgREST
  PostgREST --> RLS --> PG
  PG -->|"4. new record"| SVC
  SVC -->|"5. return data"| UM
  UM -->|"6. invalidate queries"| Invalidation
  Invalidation -->|"7. trigger refetch"| CacheEntries

  %% Realtime (futuro)
  RT -.->|"push event"| CacheEntries

  style Cache fill:#1a2a5e,color:#a0b4ff
  style Supabase fill:#052814,color:#22c55e
  style Hooks fill:#1e0a38,color:#a855f7
```

## Estrategia de caché

| Hook | `staleTime` | `refetchInterval` |
|------|-------------|-------------------|
| `useTickets` | 30s | — |
| `useKanbanTickets` | 15s | — |
| `useTicket` (detalle) | 10s | — |
| `useDashboardStats` | 60s | 5 min |
| `useProjects` | 60s | — |
| `useSprints` | 30s | — |
| `useTeams` | 60s | — |

## Optimistic Updates

El hook `useUpdateTicketStatus` (Kanban drag & drop) implementa **optimistic update**:

1. Cancela todas las queries de tickets en vuelo
2. Guarda el snapshot del estado anterior
3. Actualiza el caché localmente (inmediato en UI)
4. Llama a `ticketService.updateStatus()` en background
5. En caso de error → restaura el snapshot anterior
6. En cualquier caso → invalida y refetches las queries de tickets
