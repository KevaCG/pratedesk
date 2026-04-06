/// <reference types="vite/client" />

/**
 * @module supabase
 * Cliente singleton de Supabase tipado con el esquema de la base de datos.
 * Importar `supabase` desde aquí en servicios y hooks — nunca instanciar un nuevo cliente.
 *
 * Variables de entorno requeridas (ver .env.example):
 *   VITE_SUPABASE_URL      — URL del proyecto Supabase
 *   VITE_SUPABASE_ANON_KEY — Clave pública anon del proyecto
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Faltan variables de entorno de Supabase. Copia .env.example a .env y completa los valores.'
  )
}

/** Cliente Supabase tipado con el esquema completo de PraDesk. */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

export type SupabaseClient = typeof supabase
