import { supabase } from '@/lib/supabase'
import type { Attachment, AttachmentType } from '@/types'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes
const STORAGE_BUCKET = 'ticket-attachments'

const ALLOWED_MIME_TYPES: Record<string, AttachmentType> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/gif': 'image',
  'image/webp': 'image',
  'application/pdf': 'pdf',
  'application/msword': 'word',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'word',
  'application/vnd.ms-excel': 'excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'excel',
}

export class AttachmentError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AttachmentError'
  }
}

export const attachmentService = {
  validate(file: File): void {
    if (file.size > MAX_FILE_SIZE) {
      throw new AttachmentError(`El archivo "${file.name}" supera el límite de 10MB.`)
    }
    if (!ALLOWED_MIME_TYPES[file.type]) {
      throw new AttachmentError(
        `Tipo de archivo no permitido: ${file.type}. Solo PDF, Word, Excel e imágenes.`
      )
    }
  },

  async upload(ticketId: string, file: File, userId: string): Promise<Attachment> {
    this.validate(file)

    const ext = file.name.split('.').pop()
    const path = `${ticketId}/${Date.now()}-${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false })

    if (uploadError) throw new AttachmentError(`Error al subir archivo: ${uploadError.message}`)

    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(path)

    const { data, error: dbError } = await supabase
      .from('attachments')
      .insert({
        ticket_id: ticketId,
        user_id: userId,
        file_name: file.name,
        file_size: file.size,
        file_type: ALLOWED_MIME_TYPES[file.type],
        mime_type: file.type,
        storage_path: path,
      })
      .select('*, user:profiles(id, full_name, avatar_url)')
      .single()

    if (dbError) throw new AttachmentError(`Error al registrar adjunto: ${dbError.message}`)

    return { ...(data as Attachment), public_url: urlData.publicUrl }
  },

  async getByTicket(ticketId: string): Promise<Attachment[]> {
    const { data, error } = await supabase
      .from('attachments')
      .select('*, user:profiles(id, full_name, avatar_url)')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: false })

    if (error) throw error

    return (data as Attachment[]).map((a) => ({
      ...a,
      public_url: supabase.storage.from(STORAGE_BUCKET).getPublicUrl(a.storage_path).data.publicUrl,
    }))
  },

  async delete(attachment: Attachment): Promise<void> {
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([attachment.storage_path])

    if (storageError) throw new AttachmentError(`Error al eliminar archivo: ${storageError.message}`)

    const { error: dbError } = await supabase
      .from('attachments')
      .delete()
      .eq('id', attachment.id)

    if (dbError) throw dbError
  },

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  },
}
