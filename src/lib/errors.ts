/**
 * @module errors
 * Clases de error centralizadas para el manejo uniforme de errores
 * provenientes de Supabase y de la lógica de negocio de la aplicación.
 */

/** Códigos de error de la aplicación para identificación programática. */
export type AppErrorCode =
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'STORAGE'
  | 'NETWORK'
  | 'UNKNOWN'

/**
 * Error base de la aplicación.
 * Wrappea cualquier error de Supabase o de lógica de negocio
 * con un código semántico y un mensaje en español.
 */
export class AppError extends Error {
  readonly code: AppErrorCode

  constructor(message: string, code: AppErrorCode = 'UNKNOWN') {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}

/**
 * Convierte un error de Supabase (PostgrestError) en un AppError
 * con el código y mensaje apropiados en español.
 */
export function fromSupabaseError(error: { code?: string; message: string }): AppError {
  if (error.code === 'PGRST116') {
    return new AppError('Recurso no encontrado.', 'NOT_FOUND')
  }
  if (error.code === '42501') {
    return new AppError('No tienes permiso para realizar esta acción.', 'FORBIDDEN')
  }
  if (error.code === '23505') {
    return new AppError('Ya existe un registro con esos datos.', 'CONFLICT')
  }
  if (error.code === '23503') {
    return new AppError('Referencia inválida: el registro relacionado no existe.', 'VALIDATION')
  }
  return new AppError(error.message || 'Error inesperado del servidor.', 'UNKNOWN')
}
