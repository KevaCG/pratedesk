# Guía de Configuración — Supabase

Pasos completos para crear y configurar el proyecto Supabase para PraDesk.

---

## 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Clic en **"New Project"**
3. Completa:
   - **Name**: `pradesk-prod` (o el nombre que prefieras)
   - **Database Password**: guárdala en un lugar seguro
   - **Region**: elige la más cercana (`us-east-1` o `sa-east-1` para Colombia)
4. Espera ~2 minutos a que el proyecto inicialice

---

## 2. Obtener credenciales

1. En el dashboard de Supabase: **Project Settings → API**
2. Copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`

```bash
# En el proyecto PraDesk
cp .env.example .env
```

Edita `.env`:
```env
VITE_SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> ⚠️ **No commitear `.env` al repositorio.** Ya está en `.gitignore`.

---

## 3. Ejecutar migración inicial

1. En Supabase Dashboard: **SQL Editor → New query**
2. Pega el contenido completo de `supabase/migrations/001_initial_schema.sql`
3. Clic en **"Run"**

Debes ver: `Success. No rows returned.`

---

## 4. Ejecutar seed (datos de prueba)

1. SQL Editor → New query
2. Pega el contenido de `supabase/seed.sql`
3. Clic en **"Run"**

Esto crea:
- Organización **Pratech**
- 3 equipos: Desarrollo, Soporte, Infraestructura
- 3 proyectos: PRD, SUP, INF
- 2 sprints de prueba

---

## 5. Configurar Storage

1. En Supabase Dashboard: **Storage → New bucket**
2. Configuración:
   - **Name**: `ticket-attachments`
   - **Public bucket**: ❌ Sin marcar (privado)
3. En la pestaña **Policies** del bucket, crear:
   - **INSERT**: Usuarios autenticados pueden subir
   - **SELECT**: Usuarios autenticados pueden leer
   - **DELETE**: Solo el propietario puede eliminar

O ejecuta en SQL Editor:
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('ticket-attachments', 'ticket-attachments', false);

CREATE POLICY "Autenticados pueden subir"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);

CREATE POLICY "Autenticados pueden leer"
ON storage.objects FOR SELECT
USING (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);

CREATE POLICY "Propietario puede eliminar"
ON storage.objects FOR DELETE
USING (bucket_id = 'ticket-attachments' AND auth.uid() IS NOT NULL);
```

---

## 6. Configurar autenticación

1. En Supabase Dashboard: **Authentication → Providers**
2. **Email** ya está habilitado por defecto
3. En **Authentication → Settings**:
   - Desactivar **"Enable email confirmations"** para desarrollo (facilita testing)
   - Configurar **Site URL**: `http://localhost:5173`
   - **Redirect URLs**: `http://localhost:5173/**`

---

## 7. Crear primer usuario

### Opción A — Desde Supabase Dashboard
1. **Authentication → Users → "Invite user"**
2. Ingresa el email del usuario
3. El usuario recibirá un email de invitación

### Opción B — Desde SQL Editor
```sql
-- Primero crea el usuario en Auth (solo disponible desde el dashboard)
-- El trigger handle_new_user creará automáticamente el perfil
```

### Opción C — Desde el Login de PraDesk
Si habilitaste el registro público en Auth settings, puedes registrarte directamente desde `/login`.

---

## 8. Actualizar rol de administrador

Después de crear el primer usuario, asígnale rol de admin:
```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'tu@email.com';
```

---

## 9. Verificar la instalación

```bash
npm run dev
```

Ve a `http://localhost:5173` → debe redirigir a `/login`.

Inicia sesión con el usuario creado → debe mostrar el Dashboard.

---

## Regenerar tipos de TypeScript

Cuando el esquema de la base de datos cambie, regenerar los tipos:

```bash
npx supabase login
npx supabase gen types typescript \
  --project-id TU_PROJECT_ID \
  > src/lib/database.types.ts
```

El `PROJECT_ID` está en **Project Settings → General**.
