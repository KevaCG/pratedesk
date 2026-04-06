# Flujo de Autenticación — PraDesk

Diagrama de secuencia del flujo completo de autenticación con Supabase Auth.

```mermaid
sequenceDiagram
  actor User as Usuario
  participant Browser as Browser
  participant AuthGuard as AuthGuard
  participant useAuth as useAuth Hook
  participant AuthStore as AuthStore (Zustand)
  participant Supabase as Supabase Auth
  participant DB as Supabase DB (profiles)

  %% ── INICIO DE APP ────────────────────────────────────────────────────────
  Browser->>AuthGuard: Renderizar ruta protegida
  AuthGuard->>useAuth: useAuth()
  useAuth->>AuthStore: isLoading = true

  useAuth->>Supabase: getSession()
  
  alt Sesión activa en localStorage
    Supabase-->>useAuth: { session }
    useAuth->>DB: SELECT * FROM profiles WHERE id = session.user.id
    DB-->>useAuth: Profile data
    useAuth->>AuthStore: setUser(profile)
    AuthStore-->>AuthGuard: user = profile, isLoading = false
    AuthGuard-->>Browser: <Outlet /> (renderiza página)
  else Sin sesión
    Supabase-->>useAuth: { session: null }
    useAuth->>AuthStore: setLoading(false)
    AuthStore-->>AuthGuard: user = null, isLoading = false
    AuthGuard-->>Browser: <Navigate to="/login" />
  end

  %% ── LOGIN ────────────────────────────────────────────────────────────────
  User->>Browser: Ingresa email + contraseña
  Browser->>Supabase: signInWithPassword({ email, password })
  
  alt Credenciales válidas
    Supabase-->>Browser: { session, user }
    Note over Supabase,Browser: onAuthStateChange dispara automáticamente
    useAuth->>DB: SELECT * FROM profiles WHERE id = user.id
    DB-->>useAuth: Profile data
    useAuth->>AuthStore: setUser(profile)
    Browser-->>User: navigate('/dashboard')
  else Credenciales inválidas
    Supabase-->>Browser: AuthError
    Browser-->>User: toast.error('Credenciales inválidas')
  end

  %% ── LOGOUT ───────────────────────────────────────────────────────────────
  User->>Browser: Clic "Cerrar sesión"
  Browser->>Supabase: signOut()
  Supabase-->>Browser: OK
  useAuth->>AuthStore: clearUser()
  AuthStore-->>AuthGuard: user = null
  AuthGuard-->>Browser: <Navigate to="/login" />

  %% ── EXPIRACIÓN DE TOKEN ──────────────────────────────────────────────────
  Note over Supabase,Browser: autoRefreshToken = true (configurado en supabase.ts)
  Supabase--)Browser: Token refreshed silently
```

## Estados de carga

| Estado | `isLoading` | `user` | Resultado en AuthGuard |
|--------|-------------|--------|----------------------|
| Verificando sesión inicial | `true` | `null` | Spinner de carga |
| Autenticado | `false` | `User` | Renderiza `<Outlet />` |
| No autenticado | `false` | `null` | Redirige a `/login` |
