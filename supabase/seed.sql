-- =============================================================================
-- PraDesk — Datos de prueba (seed)
-- Ejecutar DESPUÉS de 001_initial_schema.sql
-- NOTA: Ajusta los UUIDs si ya tienes usuarios creados en auth.users
-- =============================================================================

-- ─── ORGANIZACIÓN ────────────────────────────────────────────────────────────
INSERT INTO organizations (id, name, slug) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Pratech', 'pratech')
ON CONFLICT DO NOTHING;

-- ─── EQUIPOS ─────────────────────────────────────────────────────────────────
INSERT INTO teams (id, name, description, color, icon, organization_id) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Desarrollo',      'Equipo de ingeniería de software', '#4f7cff', 'code',   '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'Soporte',         'Mesa de ayuda y soporte al usuario', '#ef4444', 'headphones', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000003', 'Infraestructura', 'DevOps y plataforma', '#14b8a6', 'server', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- ─── PROYECTOS ───────────────────────────────────────────────────────────────
INSERT INTO projects (id, name, key, description, color, team_id, organization_id) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Implementación', 'PRD', 'Proyectos de implementación de clientes', '#4f7cff', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', 'Soporte & Incidentes', 'SUP', 'Gestión de incidencias y soporte', '#ef4444', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000003', 'Infraestructura', 'INF', 'Gestión de servidores y plataforma', '#14b8a6', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- ─── SPRINT DE PRUEBA ────────────────────────────────────────────────────────
INSERT INTO sprints (id, name, goal, status, start_date, end_date, project_id) VALUES
  ('30000000-0000-0000-0000-000000000001', 'Sprint 14', 'Lanzar módulo de reportes', 'active', CURRENT_DATE - 7, CURRENT_DATE + 7, '20000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000002', 'Sprint 15', 'Integración con ERP', 'planning', CURRENT_DATE + 8, CURRENT_DATE + 22, '20000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- ─── NOTAS ───────────────────────────────────────────────────────────────────
-- Los perfiles se crean automáticamente al registrar usuarios en Supabase Auth
-- (via el trigger handle_new_user). Si necesitas crear perfiles manualmente
-- para pruebas, hazlo desde Supabase Auth → Users → "Invite user".
