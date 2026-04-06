import { useLocation } from 'react-router-dom'
import { Bell, Moon, Sun, Plus } from 'lucide-react'
import { useThemeStore, useUIStore } from '@/store'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/tickets':   'Tickets',
  '/board':     'Board Kanban',
  '/sprints':   'Sprints',
  '/teams':     'Equipos',
}

export function Topbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useThemeStore()
  const { openNewTicket } = useUIStore()
  const title = PAGE_TITLES[pathname] ?? 'PraDesk'

  return (
    <header
      className="flex items-center gap-3 px-5 flex-shrink-0"
      style={{
        height: 52,
        background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span
        style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.2px' }}
      >
        {title}
      </span>

      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <button
          className="relative flex items-center justify-center rounded"
          style={{
            width: 32, height: 32,
            background: 'var(--bg3)',
            border: '1px solid var(--border)',
            color: 'var(--text2)',
            cursor: 'pointer',
            transition: 'all .15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg4)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
        >
          <Bell size={14} />
          {/* Unread dot */}
          <span
            className="absolute rounded-full border-2"
            style={{
              width: 8, height: 8,
              top: 6, right: 6,
              background: 'var(--c-red)',
              borderColor: 'var(--bg2)',
            }}
          />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center rounded"
          style={{
            width: 32, height: 32,
            background: 'var(--bg3)',
            border: '1px solid var(--border)',
            color: 'var(--text2)',
            cursor: 'pointer',
            transition: 'all .15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg4)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        {/* New ticket */}
        <button
          onClick={openNewTicket}
          className="btn btn-primary flex items-center gap-1.5"
        >
          <Plus size={13} />
          Nuevo ticket
        </button>
      </div>
    </header>
  )
}
