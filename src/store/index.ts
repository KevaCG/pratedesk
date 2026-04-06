import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Ticket, TicketFilters } from '@/types'

// ─── THEME STORE ──────────────────────────────────────────────────────────────

/** Estado global del tema de la aplicación (dark / light). Persiste en localStorage. */
interface ThemeStore {
  theme: 'dark' | 'light'
  toggleTheme: () => void
  setTheme: (theme: 'dark' | 'light') => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: 'dark',
      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark'
          document.documentElement.classList.toggle('dark', next === 'dark')
          return { theme: next }
        }),
      setTheme: (theme) => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
        set({ theme })
      },
    }),
    { name: 'pradesk-theme' }
  )
)

// ─── UI STORE ─────────────────────────────────────────────────────────────────

/** Estado efímero de la interfaz: panel de detalle, modal de ticket, sidebar y filtros activos. */
interface UIStore {
  selectedTicket: Ticket | null
  isDetailOpen: boolean
  openTicketDetail: (ticket: Ticket) => void
  closeTicketDetail: () => void

  isNewTicketOpen: boolean
  openNewTicket: () => void
  closeNewTicket: () => void

  isSidebarCollapsed: boolean
  toggleSidebar: () => void

  activeProjectId: string | null
  setActiveProjectId: (id: string | null) => void

  ticketFilters: TicketFilters
  setTicketFilters: (filters: Partial<TicketFilters>) => void
  resetTicketFilters: () => void
}

const defaultFilters: TicketFilters = {
  search: '',
  type: 'all',
  status: 'all',
  priority: 'all',
}

export const useUIStore = create<UIStore>()((set) => ({
  selectedTicket: null,
  isDetailOpen: false,
  openTicketDetail: (ticket) => set({ selectedTicket: ticket, isDetailOpen: true }),
  closeTicketDetail: () => set({ isDetailOpen: false, selectedTicket: null }),

  isNewTicketOpen: false,
  openNewTicket: () => set({ isNewTicketOpen: true }),
  closeNewTicket: () => set({ isNewTicketOpen: false }),

  isSidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),

  activeProjectId: null,
  setActiveProjectId: (id) => set({ activeProjectId: id }),

  ticketFilters: defaultFilters,
  setTicketFilters: (filters) =>
    set((s) => ({ ticketFilters: { ...s.ticketFilters, ...filters } })),
  resetTicketFilters: () => set({ ticketFilters: defaultFilters }),
}))

// ─── AUTH STORE ───────────────────────────────────────────────────────────────

/** Estado del usuario autenticado. Se sincroniza con la sesión de Supabase via `useAuth`. */
interface AuthStore {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  clearUser: () => void
}

export const useAuthStore = create<AuthStore>()((set) => ({
  user: null,
  isLoading: true,
  setUser: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  clearUser: () => set({ user: null, isLoading: false }),
}))
