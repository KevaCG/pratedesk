# Árbol de Componentes — PraDesk

Estructura jerárquica completa de los componentes React de la aplicación.

```mermaid
graph TD
  App["App.tsx\nQueryClientProvider\nBrowserRouter\nThemeInitializer\nToaster"]

  App --> LoginPage["LoginPage\n/login"]
  App --> AuthGuard["AuthGuard\n(protege rutas)"]
  AuthGuard --> AppLayout["AppLayout\n(estructura principal)"]

  AppLayout --> Sidebar
  AppLayout --> Topbar
  AppLayout --> Main["main\n(Outlet → página activa)"]
  AppLayout --> TicketDetailPanel["TicketDetailPanel\n(overlay global)"]
  AppLayout --> NewTicketModal["NewTicketModal\n(overlay global)"]

  subgraph Pages["Páginas (Outlet)"]
    Main --> DashboardPage
    Main --> TicketsPage
    Main --> KanbanPage
    Main --> SprintsPage
    Main --> TeamsPage
  end

  %% Sidebar internals
  Sidebar --> NavLink1["NavLink Dashboard"]
  Sidebar --> NavLink2["NavLink Tickets"]
  Sidebar --> NavLink3["NavLink Board"]
  Sidebar --> NavLink4["NavLink Sprints"]
  Sidebar --> NavLink5["NavLink Teams"]
  Sidebar --> SectionLabel
  Sidebar --> UserInfo["User Info\n+ LogOut"]

  %% Dashboard internals
  DashboardPage --> StatCard1["StatCard Abiertos"]
  DashboardPage --> StatCard2["StatCard En Progreso"]
  DashboardPage --> StatCard3["StatCard Resueltos"]
  DashboardPage --> StatCard4["StatCard SLA Risk"]
  DashboardPage --> ActivityList["Actividad Reciente"]

  %% Tickets internals
  TicketsPage --> FilterBar["Filter Bar\nSearch + Selects"]
  TicketsPage --> TicketTable["Ticket Table\n(rows)"]

  %% Kanban internals
  KanbanPage --> ProjectSelect["Project Select"]
  KanbanPage --> KanbanColumns["Kanban Columns × 5"]
  KanbanColumns --> TicketCard["TicketCard\n(por ticket)"]

  %% Sprints internals
  SprintsPage --> ProjectSelect2["Project Select"]
  SprintsPage --> SprintCard["SprintCard\n(por sprint)"]

  %% Teams internals
  TeamsPage --> TeamCard["TeamCard\n(por equipo)"]

  %% NewTicketModal internals
  NewTicketModal --> TicketForm["Form\nreact-hook-form"]

  %% TicketDetailPanel internals
  TicketDetailPanel --> DetailHeader["Header\nticket_key + title"]
  TicketDetailPanel --> DetailMeta["Meta\nstatus, priority, assignee"]
  TicketDetailPanel --> CommentList["Comments"]
  TicketDetailPanel --> AttachmentList["Attachments"]
  TicketDetailPanel --> HistoryList["History"]

  style App fill:#1a2a5e,color:#fff
  style AuthGuard fill:#2a0808,color:#ef4444
  style AppLayout fill:#052814,color:#22c55e
  style Pages fill:#1e0a38,color:#a855f7
```

## Stores que consume cada componente

| Componente | ThemeStore | UIStore | AuthStore |
|-----------|:----------:|:-------:|:---------:|
| App / ThemeInitializer | ✅ | — | — |
| Topbar | ✅ | ✅ `openNewTicket` | — |
| Sidebar | — | — | ✅ `user` |
| AuthGuard | — | — | — (usa useAuth) |
| TicketsPage | — | ✅ `filters, openDetail` | — |
| KanbanPage | — | ✅ `activeProjectId, openDetail` | — |
| SprintsPage | — | ✅ `activeProjectId` | — |
| NewTicketModal | — | ✅ `isOpen, close` | ✅ `user.id` |
| TicketDetailPanel | — | ✅ `selectedTicket, close` | ✅ `user.id` |
