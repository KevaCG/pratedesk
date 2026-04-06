# Arquitectura General — PraDesk

Diagrama de la arquitectura de capas del frontend de PraDesk.

```mermaid
graph TB
  subgraph Browser["🌐 Browser"]
    subgraph React["React 18 App"]
      direction TB
      Router["React Router DOM\nRouting / Navigation"]
      
      subgraph Pages["Pages"]
        LP[LoginPage]
        DP[DashboardPage]
        TP[TicketsPage]
        KP[KanbanPage]
        SP[SprintsPage]
        TeP[TeamsPage]
      end

      subgraph Components["Shared Components"]
        AL[AppLayout]
        AG[AuthGuard]
        SB[Sidebar]
        TB[Topbar]
        NTM[NewTicketModal]
        TDP[TicketDetailPanel]
      end

      subgraph State["State Layer"]
        ZT[ThemeStore\nZustand]
        ZU[UIStore\nZustand]
        ZA[AuthStore\nZustand]
        RQ["React Query\nServer State Cache"]
      end

      subgraph Hooks["Custom Hooks"]
        HA[useAuth]
        HT[useTickets]
        HP[useProjects]
        HSp[useSprints]
        HTm[useTeams]
        HD[useDashboard]
      end

      subgraph Services["Services"]
        TS[ticketService]
        PS[projectService]
        SS[sprintService]
        TmS[teamService]
        DS[dashboardService]
        AS[attachmentService]
      end
    end
  end

  subgraph Supabase["☁️ Supabase"]
    Auth[Auth\nJWT Sessions]
    DB[(PostgreSQL\nRLS enabled)]
    Storage[Storage\nticket-attachments]
    RT[Realtime\nWebSocket]
  end

  Router --> Pages
  Pages --> Components
  Pages --> Hooks
  Hooks --> State
  Hooks --> Services
  Services --> Auth
  Services --> DB
  Services --> Storage
  RT -.->|events| RQ
```

## Capas y responsabilidades

| Capa | Responsabilidad |
|------|----------------|
| **Pages** | Composición de UI; orquestan hooks y componentes |
| **Components** | Elementos reutilizables (layout, modales, paneles) |
| **Hooks** | Encapsulan React Query + mutations para cada dominio |
| **Services** | Única capa que habla con Supabase directamente |
| **Store (Zustand)** | Estado efímero de UI y estado de sesión del usuario |
| **React Query** | Caché de datos del servidor, deduplicación y refetch |
| **lib/** | Cliente Supabase, tipos de DB, query keys centralizados |
| **types/** | Contrato TypeScript del dominio (Ticket, User, Sprint…) |
| **utils/** | Funciones puras: formato de fechas, colores, iniciales |
