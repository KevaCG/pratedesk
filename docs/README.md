# PraDesk — Documentación

Documentación técnica del proyecto **PraDesk**, un sistema de gestión de tickets tipo Jira desarrollado para **Pratech**.

## Índice

| Documento | Descripción |
|-----------|-------------|
| [architecture.md](./architecture.md) | Arquitectura general del frontend |
| [database-schema.md](./database-schema.md) | Esquema de la base de datos (ERD) |
| [auth-flow.md](./auth-flow.md) | Flujo de autenticación con Supabase |
| [data-flow.md](./data-flow.md) | Flujo de datos React Query ↔ Supabase |
| [components-tree.md](./components-tree.md) | Árbol de componentes React |
| [supabase-setup.md](./supabase-setup.md) | Guía de configuración inicial de Supabase |

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Framework | React 18 + TypeScript |
| Bundler | Vite 5 |
| Estilos | TailwindCSS 3 + CSS Variables (design tokens) |
| Estado global | Zustand 4 |
| Server state | TanStack React Query 5 |
| Backend / DB | Supabase (PostgreSQL + Auth + Storage + RLS) |
| Drag & Drop | dnd-kit |
| Formularios | React Hook Form |
| Routing | React Router DOM 6 |
| Iconos | Lucide React |
| Notificaciones | React Hot Toast |

## Estructura del proyecto

```
pradesk/
├── docs/                   # Documentación técnica
├── supabase/
│   ├── migrations/         # Migraciones SQL
│   │   └── 001_initial_schema.sql
│   └── seed.sql            # Datos de prueba
└── src/
    ├── components/
    │   ├── layout/         # AppLayout, AuthGuard, Sidebar, Topbar
    │   └── tickets/        # NewTicketModal, TicketDetailPanel
    ├── hooks/              # React Query hooks por dominio
    ├── lib/                # supabase.ts, database.types.ts, queryKeys.ts, errors.ts
    ├── pages/              # Páginas por ruta
    ├── services/           # Capa de acceso a Supabase
    ├── store/              # Zustand stores (theme, UI, auth)
    ├── types/              # Tipos de dominio TypeScript
    └── utils/              # Helpers y constantes de display
```

## Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY

# 3. Configurar Supabase (ver supabase-setup.md)

# 4. Iniciar servidor de desarrollo
npm run dev
```

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo en `localhost:5173` |
| `npm run build` | Build de producción |
| `npm run lint` | Linting con ESLint |
| `npm run format` | Formateo con Prettier |
