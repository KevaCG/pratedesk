-- =============================================================================
-- PraDesk — Migración inicial del esquema
-- Ejecutar en: Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- Orden de ejecución: este archivo completo, de arriba a abajo
-- =============================================================================

-- ─── EXTENSIONES ─────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- búsqueda full-text por similitud

-- =============================================================================
-- TABLAS
-- =============================================================================

-- ─── ORGANIZACIONES ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS organizations (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PERFILES (extiende auth.users de Supabase) ───────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email           TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  avatar_url      TEXT,
  role            TEXT NOT NULL DEFAULT 'viewer'
                    CHECK (role IN ('admin','manager','developer','viewer')),
  team_id         UUID,                         -- FK añadida tras crear teams
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── EQUIPOS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teams (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  description     TEXT,
  color           TEXT NOT NULL DEFAULT '#4f7cff',
  icon            TEXT NOT NULL DEFAULT 'users',
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- FK diferida (profiles → teams, teams → profiles forman un ciclo)
ALTER TABLE profiles
  ADD CONSTRAINT profiles_team_id_fkey
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL;

-- ─── PROYECTOS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  key             TEXT NOT NULL,               -- e.g. "PRD", "SUP", "INF"
  description     TEXT,
  color           TEXT NOT NULL DEFAULT '#4f7cff',
  team_id         UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  ticket_counter  INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (key, organization_id)
);

-- ─── SPRINTS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sprints (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  goal        TEXT,
  status      TEXT NOT NULL DEFAULT 'planning'
                CHECK (status IN ('planning','active','completed')),
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

-- ─── TICKETS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number    INTEGER NOT NULL,           -- auto-incrementado por trigger
  ticket_key       TEXT NOT NULL,             -- e.g. "PRD-001"
  title            TEXT NOT NULL,
  description      TEXT,
  type             TEXT NOT NULL DEFAULT 'support'
                     CHECK (type IN ('implementation','support','infrastructure','bug')),
  status           TEXT NOT NULL DEFAULT 'backlog'
                     CHECK (status IN ('backlog','todo','in_progress','in_review','done')),
  priority         TEXT NOT NULL DEFAULT 'medium'
                     CHECK (priority IN ('critical','high','medium','low')),
  project_id       UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sprint_id        UUID REFERENCES sprints(id) ON DELETE SET NULL,
  assignee_id      UUID REFERENCES profiles(id) ON DELETE SET NULL,
  reporter_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  team_id          UUID REFERENCES teams(id) ON DELETE SET NULL,
  due_date         DATE,
  estimated_hours  NUMERIC(6,2),
  logged_hours     NUMERIC(6,2) NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (ticket_key, project_id)
);

-- ─── COMENTARIOS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id  UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ADJUNTOS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attachments (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id    UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  file_name    TEXT NOT NULL,
  file_size    BIGINT NOT NULL CHECK (file_size <= 10485760), -- 10 MB
  file_type    TEXT NOT NULL CHECK (file_type IN ('image','pdf','word','excel','other')),
  mime_type    TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── HISTORIAL DE CAMBIOS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_history (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id     UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  field_changed TEXT NOT NULL,
  old_value     TEXT,
  new_value     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ÍNDICES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_tickets_project   ON tickets(project_id);
CREATE INDEX IF NOT EXISTS idx_tickets_sprint    ON tickets(sprint_id);
CREATE INDEX IF NOT EXISTS idx_tickets_assignee  ON tickets(assignee_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status    ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority  ON tickets(priority);
CREATE INDEX IF NOT EXISTS idx_comments_ticket   ON comments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_history_ticket    ON ticket_history(ticket_id);
CREATE INDEX IF NOT EXISTS idx_profiles_org      ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_projects_team     ON projects(team_id);

-- Full-text search sobre título de ticket
CREATE INDEX IF NOT EXISTS idx_tickets_title_trgm
  ON tickets USING GIN (title gin_trgm_ops);

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- ── Auto-incrementar ticket_number por proyecto ───────────────────────────────
CREATE OR REPLACE FUNCTION increment_ticket_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  next_num INTEGER;
  proj_key TEXT;
BEGIN
  UPDATE projects
    SET ticket_counter = ticket_counter + 1
    WHERE id = NEW.project_id
    RETURNING ticket_counter, key INTO next_num, proj_key;

  NEW.ticket_number := next_num;
  NEW.ticket_key    := proj_key || '-' || LPAD(next_num::TEXT, 3, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ticket_number
  BEFORE INSERT ON tickets
  FOR EACH ROW EXECUTE FUNCTION increment_ticket_number();

-- ── updated_at automático ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_tickets_updated_at
  BEFORE UPDATE ON tickets
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Crear perfil al registrar usuario ────────────────────────────────────────
-- NOTA: necesita que exista al menos 1 organización; ajusta el org_id en seed.sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  default_org UUID;
BEGIN
  SELECT id INTO default_org FROM organizations LIMIT 1;

  INSERT INTO profiles (id, email, full_name, organization_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    default_org
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Registrar historial de cambios automáticamente ───────────────────────────
CREATE OR REPLACE FUNCTION record_ticket_history()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  changed_by UUID;
BEGIN
  -- Usar el reporter como fallback cuando no hay usuario del contexto
  changed_by := COALESCE(auth.uid(), NEW.reporter_id);

  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO ticket_history (ticket_id, user_id, field_changed, old_value, new_value)
    VALUES (NEW.id, changed_by, 'status', OLD.status, NEW.status);
  END IF;

  IF OLD.assignee_id IS DISTINCT FROM NEW.assignee_id THEN
    INSERT INTO ticket_history (ticket_id, user_id, field_changed, old_value, new_value)
    VALUES (NEW.id, changed_by, 'assignee_id',
            OLD.assignee_id::TEXT, NEW.assignee_id::TEXT);
  END IF;

  IF OLD.priority IS DISTINCT FROM NEW.priority THEN
    INSERT INTO ticket_history (ticket_id, user_id, field_changed, old_value, new_value)
    VALUES (NEW.id, changed_by, 'priority', OLD.priority, NEW.priority);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ticket_history
  AFTER UPDATE ON tickets
  FOR EACH ROW EXECUTE FUNCTION record_ticket_history();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

ALTER TABLE organizations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams           ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects        ENABLE ROW LEVEL SECURITY;
ALTER TABLE sprints         ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments        ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_history  ENABLE ROW LEVEL SECURITY;

-- ── Función de ayuda: obtener org_id del usuario actual ──────────────────────
CREATE OR REPLACE FUNCTION current_user_org()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid()
$$;

-- ── Organizaciones ────────────────────────────────────────────────────────────
CREATE POLICY "org_select" ON organizations FOR SELECT
  USING (id = current_user_org());

-- ── Perfiles ─────────────────────────────────────────────────────────────────
CREATE POLICY "profiles_select" ON profiles FOR SELECT
  USING (organization_id = current_user_org());

CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  USING (id = auth.uid());

-- ── Equipos ──────────────────────────────────────────────────────────────────
CREATE POLICY "teams_select" ON teams FOR SELECT
  USING (organization_id = current_user_org());

CREATE POLICY "teams_insert" ON teams FOR INSERT
  WITH CHECK (organization_id = current_user_org());

CREATE POLICY "teams_update" ON teams FOR UPDATE
  USING (organization_id = current_user_org());

-- ── Proyectos ────────────────────────────────────────────────────────────────
CREATE POLICY "projects_select" ON projects FOR SELECT
  USING (organization_id = current_user_org());

CREATE POLICY "projects_insert" ON projects FOR INSERT
  WITH CHECK (organization_id = current_user_org());

CREATE POLICY "projects_update" ON projects FOR UPDATE
  USING (organization_id = current_user_org());

-- ── Sprints ──────────────────────────────────────────────────────────────────
CREATE POLICY "sprints_select" ON sprints FOR SELECT
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_user_org()
  ));

CREATE POLICY "sprints_all" ON sprints FOR ALL
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_user_org()
  ));

-- ── Tickets ──────────────────────────────────────────────────────────────────
CREATE POLICY "tickets_select" ON tickets FOR SELECT
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_user_org()
  ));

CREATE POLICY "tickets_insert" ON tickets FOR INSERT
  WITH CHECK (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_user_org()
  ));

CREATE POLICY "tickets_update" ON tickets FOR UPDATE
  USING (project_id IN (
    SELECT id FROM projects WHERE organization_id = current_user_org()
  ));

CREATE POLICY "tickets_delete" ON tickets FOR DELETE
  USING (reporter_id = auth.uid());

-- ── Comentarios ──────────────────────────────────────────────────────────────
CREATE POLICY "comments_select" ON comments FOR SELECT
  USING (ticket_id IN (
    SELECT id FROM tickets
    WHERE project_id IN (SELECT id FROM projects WHERE organization_id = current_user_org())
  ));

CREATE POLICY "comments_insert" ON comments FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "comments_update_own" ON comments FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "comments_delete_own" ON comments FOR DELETE
  USING (user_id = auth.uid());

-- ── Adjuntos ─────────────────────────────────────────────────────────────────
CREATE POLICY "attachments_select" ON attachments FOR SELECT
  USING (ticket_id IN (
    SELECT id FROM tickets
    WHERE project_id IN (SELECT id FROM projects WHERE organization_id = current_user_org())
  ));

CREATE POLICY "attachments_insert" ON attachments FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "attachments_delete_own" ON attachments FOR DELETE
  USING (user_id = auth.uid());

-- ── Historial ────────────────────────────────────────────────────────────────
CREATE POLICY "history_select" ON ticket_history FOR SELECT
  USING (ticket_id IN (
    SELECT id FROM tickets
    WHERE project_id IN (SELECT id FROM projects WHERE organization_id = current_user_org())
  ));

-- =============================================================================
-- STORAGE
-- =============================================================================

-- Bucket para adjuntos de tickets (crear desde Dashboard → Storage o con la API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('ticket-attachments', 'ticket-attachments', false);

-- Política de storage: solo usuarios de la misma org pueden leer/subir
-- CREATE POLICY "storage_read" ON storage.objects FOR SELECT
--   USING (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);
-- CREATE POLICY "storage_insert" ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);
-- CREATE POLICY "storage_delete" ON storage.objects FOR DELETE
--   USING (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);
