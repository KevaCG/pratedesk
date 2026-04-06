// Centralized query keys for React Query cache management
// Usage: queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.all })

export const QUERY_KEYS = {
  tickets: {
    all: ['tickets'] as const,
    lists: () => [...QUERY_KEYS.tickets.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...QUERY_KEYS.tickets.lists(), filters] as const,
    details: () => [...QUERY_KEYS.tickets.all, 'detail'] as const,
    detail: (id: string) => [...QUERY_KEYS.tickets.details(), id] as const,
    byProject: (projectId: string) => [...QUERY_KEYS.tickets.all, 'project', projectId] as const,
    bySprint: (sprintId: string) => [...QUERY_KEYS.tickets.all, 'sprint', sprintId] as const,
  },
  sprints: {
    all: ['sprints'] as const,
    list: (projectId: string) => [...QUERY_KEYS.sprints.all, projectId] as const,
    active: (projectId: string) => [...QUERY_KEYS.sprints.all, projectId, 'active'] as const,
    detail: (id: string) => [...QUERY_KEYS.sprints.all, 'detail', id] as const,
  },
  teams: {
    all: ['teams'] as const,
    list: () => [...QUERY_KEYS.teams.all, 'list'] as const,
    detail: (id: string) => [...QUERY_KEYS.teams.all, id] as const,
    members: (id: string) => [...QUERY_KEYS.teams.all, id, 'members'] as const,
  },
  projects: {
    all: ['projects'] as const,
    list: () => [...QUERY_KEYS.projects.all, 'list'] as const,
    detail: (id: string) => [...QUERY_KEYS.projects.all, id] as const,
  },
  users: {
    all: ['users'] as const,
    me: () => [...QUERY_KEYS.users.all, 'me'] as const,
    list: () => [...QUERY_KEYS.users.all, 'list'] as const,
    detail: (id: string) => [...QUERY_KEYS.users.all, id] as const,
  },
  comments: {
    byTicket: (ticketId: string) => ['comments', ticketId] as const,
  },
  attachments: {
    byTicket: (ticketId: string) => ['attachments', ticketId] as const,
  },
  dashboard: {
    stats: () => ['dashboard', 'stats'] as const,
    activity: () => ['dashboard', 'activity'] as const,
  },
} as const
