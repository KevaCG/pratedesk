import { X, Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useUIStore, useAuthStore } from '@/store'
import { useCreateTicket } from '@/hooks/useTickets'
import type { CreateTicketForm } from '@/types'

export function NewTicketModal() {
  const { isNewTicketOpen, closeNewTicket } = useUIStore()
  const { user } = useAuthStore()
  const { mutate: createTicket, isPending } = useCreateTicket()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateTicketForm>({
    defaultValues: { type: 'support', priority: 'medium', project_id: '' },
  })

  if (!isNewTicketOpen) return null

  const onSubmit = (form: CreateTicketForm) => {
    if (!user) return
    createTicket({ form, reporterId: user.id }, {
      onSuccess: () => { reset() },
    })
  }

  const handleClose = () => { reset(); closeNewTicket() }

  return (
    <>
      <div
        className="fixed inset-0 z-[60]"
        style={{ background: 'rgba(0,0,0,0.6)' }}
        onClick={handleClose}
      />
      <div
        className="fixed inset-0 z-[61] flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <div
          className="rounded-xl overflow-hidden flex flex-col"
          style={{
            width: 540,
            maxHeight: '88vh',
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            boxShadow: '0 24px 64px rgba(0,0,0,.5)',
            animation: 'fadeIn .18s ease',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="flex items-center px-6 py-4 flex-shrink-0"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>Nuevo ticket</h2>
            <button
              onClick={handleClose}
              className="ml-auto flex items-center justify-center rounded"
              style={{
                width: 28, height: 28,
                background: 'var(--bg3)',
                border: '1px solid var(--border)',
                color: 'var(--text2)',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
            </button>
          </div>

          {/* Body */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="overflow-y-auto flex-1"
          >
            <div className="flex flex-col gap-4 px-6 py-5">

              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>
                  Título *
                </label>
                <input
                  {...register('title', { required: 'El título es requerido' })}
                  className="form-input"
                  placeholder="Describe el ticket brevemente…"
                />
                {errors.title && (
                  <span style={{ fontSize: 11, color: 'var(--c-red)' }}>{errors.title.message}</span>
                )}
              </div>

              {/* Type + Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Tipo</label>
                  <select {...register('type')} className="form-input">
                    <option value="implementation">Implementación</option>
                    <option value="support">Soporte</option>
                    <option value="infrastructure">Infraestructura</option>
                    <option value="bug">Bug</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Prioridad</label>
                  <select {...register('priority')} className="form-input">
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="critical">Crítica</option>
                  </select>
                </div>
              </div>

              {/* Project + Sprint */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Proyecto *</label>
                  <select
                    {...register('project_id', { required: 'Selecciona un proyecto' })}
                    className="form-input"
                  >
                    <option value="">Seleccionar…</option>
                    <option value="prd">Implementación</option>
                    <option value="sup">Soporte & Incidentes</option>
                    <option value="inf">Infraestructura</option>
                  </select>
                  {errors.project_id && (
                    <span style={{ fontSize: 11, color: 'var(--c-red)' }}>{errors.project_id.message}</span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Sprint</label>
                  <select {...register('sprint_id')} className="form-input">
                    <option value="">Backlog</option>
                    <option value="sprint-14">Sprint 14 (actual)</option>
                  </select>
                </div>
              </div>

              {/* Assignee + Due date */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Asignar a</label>
                  <select {...register('assignee_id')} className="form-input">
                    <option value="">Sin asignar</option>
                    <option value="user-1">Ana García</option>
                    <option value="user-2">Laura Pérez</option>
                    <option value="user-3">Diego Ramírez</option>
                    <option value="user-4">Carlos Mora</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Fecha límite</label>
                  <input {...register('due_date')} type="date" className="form-input" />
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Descripción</label>
                <textarea
                  {...register('description')}
                  className="form-input"
                  rows={4}
                  style={{ resize: 'vertical', lineHeight: 1.55 }}
                  placeholder="Describe el problema o tarea con detalle…"
                />
              </div>

              {/* Upload zone */}
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>Adjuntos</label>
                <div
                  className="rounded-lg text-center cursor-pointer"
                  style={{
                    border: '1.5px dashed var(--border2)',
                    padding: '18px',
                    fontSize: 12,
                    color: 'var(--text3)',
                    transition: 'all .15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)'
                    e.currentTarget.style.background = 'var(--accent-dim)'
                    e.currentTarget.style.color = 'var(--accent)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border2)'
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = 'var(--text3)'
                  }}
                >
                  <Upload size={18} style={{ margin: '0 auto 6px' }} />
                  <div>Arrastra archivos o haz clic para adjuntar</div>
                  <div style={{ fontSize: 10, marginTop: 3, opacity: 0.7 }}>
                    PDF, Word, Excel, imágenes · Máx 10MB por archivo
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex justify-end gap-2 px-6 py-4 flex-shrink-0"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              <button type="button" className="btn btn-ghost" onClick={handleClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={isPending}>
                {isPending ? 'Creando…' : 'Crear ticket'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
