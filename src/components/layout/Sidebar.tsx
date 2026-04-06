import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Ticket, Kanban, Timer, Users, Plus, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store'
import { useAuth } from '@/hooks/useAuth'
import { cn, getInitials, getAvatarColor } from '@/utils'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tickets',   icon: Ticket,          label: 'Tickets' },
  { to: '/board',     icon: Kanban,          label: 'Board Kanban' },
  { to: '/sprints',   icon: Timer,           label: 'Sprints' },
]

const PROJECTS = [
  { key: 'PRD', label: 'Implementación', color: 'var(--accent)' },
  { key: 'SUP', label: 'Soporte & Incidentes', color: 'var(--c-red)' },
  { key: 'INF', label: 'Infraestructura', color: 'var(--c-teal)' },
]

/** Barra de navegación lateral con enlaces principales, proyectos y datos del usuario activo. */
export function Sidebar() {
  const { user } = useAuthStore()
  const { signOut } = useAuth()

  return (
    <aside
      className="flex flex-col overflow-hidden"
      style={{
        width: 220,
        minWidth: 220,
        background: 'var(--bg2)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-2 px-4"
        style={{ height: 52, borderBottom: '1px solid var(--border)', flexShrink: 0 }}
      >
        <div
          className="flex items-center justify-center rounded-lg text-white font-semibold text-sm flex-shrink-0"
          style={{ width: 28, height: 28, background: 'var(--accent)', fontSize: 13, letterSpacing: '-0.5px' }}
        >
          Pd
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.3px' }}>
            PraDesk
          </div>
          <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
            Pratech
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {/* General */}
        <SectionLabel>General</SectionLabel>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn('nav-item', isActive && 'active')}>
            {({ isActive }) => (
              <>
                <Icon size={15} style={{ opacity: isActive ? 1 : 0.6, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{label}</span>
              </>
            )}
          </NavLink>
        ))}

        {/* Projects */}
        <SectionLabel>Proyectos</SectionLabel>
        {PROJECTS.map(({ key, label, color }) => (
          <NavLink
            key={key}
            to={`/board?project=${key}`}
            className={({ isActive }) => cn('nav-item', isActive && 'active')}
          >
            <div
              className="rounded-full flex-shrink-0"
              style={{ width: 8, height: 8, background: color }}
            />
            <span style={{ flex: 1, fontSize: 13 }}>{label}</span>
          </NavLink>
        ))}
        <button
          className="nav-item w-full text-left"
          style={{ opacity: 0.5 }}
          disabled
        >
          <Plus size={14} style={{ flexShrink: 0 }} />
          Nuevo proyecto
        </button>

        {/* Org */}
        <SectionLabel>Organización</SectionLabel>
        <NavLink to="/teams" className={({ isActive }) => cn('nav-item', isActive && 'active')}>
          {({ isActive }) => (
            <>
              <Users size={15} style={{ opacity: isActive ? 1 : 0.6, flexShrink: 0 }} />
              Equipos
            </>
          )}
        </NavLink>
      </nav>

      {/* User */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <div
          className="flex items-center gap-2 rounded cursor-pointer group"
          style={{ padding: '7px 8px', transition: 'background .15s' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          {/* Avatar */}
          <div
            className="flex items-center justify-center rounded-full text-white font-semibold flex-shrink-0"
            style={{
              width: 28,
              height: 28,
              background: user ? getAvatarColor(user.id) : 'var(--accent)',
              fontSize: 11,
            }}
          >
            {user ? getInitials(user.full_name) : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div
              className="truncate"
              style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}
            >
              {user?.full_name ?? 'Usuario'}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text3)' }}>
              {user?.role ?? 'viewer'}
            </div>
          </div>
          <button
            title="Cerrar sesión"
            onClick={signOut}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: 'var(--text3)', padding: 2 }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        padding: '8px 12px 3px',
        fontSize: 10,
        fontWeight: 500,
        letterSpacing: '0.6px',
        textTransform: 'uppercase',
        color: 'var(--text3)',
      }}
    >
      {children}
    </div>
  )
}
