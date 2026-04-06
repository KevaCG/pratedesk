import { X, Paperclip } from 'lucide-react'
import { useUIStore } from '@/store'
import {
  TICKET_TYPE_LABELS, TICKET_STATUS_LABELS, TICKET_PRIORITY_LABELS,
  TICKET_PRIORITY_COLORS,
  formatRelativeTime, formatDate, getInitials, getAvatarColor,
} from '@/utils'
import { attachmentService } from '@/services/attachmentService'

export function TicketDetailPanel() {
  const { isDetailOpen, selectedTicket, closeTicketDetail } = useUIStore()

  if (!isDetailOpen || !selectedTicket) return null

  const t = selectedTicket

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50"
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={closeTicketDetail}
      />

      {/* Panel */}
      <div
        className="fixed right-0 top-0 h-full z-50 flex flex-col animate-slide-in overflow-y-auto"
        style={{
          width: 680,
          background: 'var(--bg2)',
          borderLeft: '1px solid var(--border)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start gap-3 px-6 py-5 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex-1 min-w-0">
            <div style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 11, color: 'var(--text3)', marginBottom: 5 }}>
              {t.ticket_key}
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.3px', lineHeight: 1.4 }}>
              {t.title}
            </h2>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <TypeBadge type={t.type} />
              <StatusBadge status={t.status} />
              <PriorityBadge priority={t.priority} />
              {t.sprint && (
                <span className="badge" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                  {t.sprint.name}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={closeTicketDetail}
            className="flex items-center justify-center rounded flex-shrink-0"
            style={{
              width: 28, height: 28,
              background: 'var(--bg3)',
              border: '1px solid var(--border)',
              color: 'var(--text2)',
              cursor: 'pointer',
              transition: 'all .15s',
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="flex gap-6 px-6 py-5 flex-1">
          {/* Main */}
          <div className="flex-1 min-w-0 flex flex-col gap-5">

            {/* Description */}
            <Section title="Descripción">
              <div
                className="rounded-lg"
                style={{
                  background: 'var(--bg3)',
                  border: '1px solid var(--border)',
                  padding: '12px 14px',
                  fontSize: 13,
                  color: 'var(--text2)',
                  lineHeight: 1.65,
                }}
              >
                {t.description || <span style={{ color: 'var(--text3)' }}>Sin descripción.</span>}
              </div>
            </Section>

            {/* Attachments */}
            <Section title={`Adjuntos${t.attachments?.length ? ` (${t.attachments.length})` : ''}`}>
              {t.attachments && t.attachments.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {t.attachments.map((att) => (
                    <a
                      key={att.id}
                      href={att.public_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded cursor-pointer"
                      style={{
                        background: 'var(--bg3)',
                        border: '1px solid var(--border)',
                        padding: '9px 11px',
                        transition: 'border-color .15s',
                        textDecoration: 'none',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                    >
                      <div
                        className="flex items-center justify-center rounded flex-shrink-0"
                        style={{ width: 30, height: 30, background: 'var(--bg4)', fontSize: 13 }}
                      >
                        {att.file_type === 'pdf' ? '📄' :
                         att.file_type === 'excel' ? '📊' :
                         att.file_type === 'word' ? '📝' : '🖼️'}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate" style={{ fontSize: 11, fontWeight: 500, color: 'var(--text)' }}>
                          {att.file_name}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text3)' }}>
                          {attachmentService.formatSize(att.file_size)}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
              <UploadZone ticketId={t.id} />
            </Section>

            {/* Comments */}
            <Section title={`Comentarios${t.comments?.length ? ` (${t.comments.length})` : ''}`}>
              <div className="flex flex-col gap-3">
                {t.comments?.map((c) => (
                  <div key={c.id} className="flex gap-2.5">
                    <Avatar name={c.user?.full_name ?? 'U'} userId={c.user?.id ?? ''} size={22} />
                    <div className="flex-1">
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>
                        {c.user?.full_name} · {formatRelativeTime(c.created_at)}
                      </div>
                      <div
                        className="rounded-lg"
                        style={{
                          background: 'var(--bg3)',
                          border: '1px solid var(--border)',
                          padding: '9px 12px',
                          fontSize: 12,
                          color: 'var(--text)',
                          lineHeight: 1.55,
                        }}
                      >
                        {c.content}
                      </div>
                    </div>
                  </div>
                ))}

                {/* New comment input */}
                <div className="flex gap-2.5 mt-1">
                  <Avatar name="Yo" userId="me" size={22} />
                  <input
                    className="form-input flex-1"
                    style={{ fontSize: 12 }}
                    placeholder="Escribe un comentario…"
                  />
                </div>
              </div>
            </Section>
          </div>

          {/* Sidebar */}
          <div style={{ width: 192, flexShrink: 0 }}>
            <Section title="Detalles">
              <div>
                <DetailField label="Asignado a">
                  {t.assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar name={t.assignee.full_name} userId={t.assignee.id} size={18} />
                      <span>{t.assignee.full_name.split(' ')[0]}</span>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text3)' }}>Sin asignar</span>
                  )}
                </DetailField>
                <DetailField label="Reporter">
                  {t.reporter && (
                    <div className="flex items-center gap-1.5">
                      <Avatar name={t.reporter.full_name} userId={t.reporter.id} size={18} />
                      <span>{t.reporter.full_name.split(' ')[0]}</span>
                    </div>
                  )}
                </DetailField>
                <DetailField label="Tipo">
                  <TypeBadge type={t.type} />
                </DetailField>
                <DetailField label="Prioridad">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="rounded-full"
                      style={{
                        width: 7, height: 7,
                        background: TICKET_PRIORITY_COLORS[t.priority],
                        flexShrink: 0,
                      }}
                    />
                    {TICKET_PRIORITY_LABELS[t.priority]}
                  </div>
                </DetailField>
                <DetailField label="Estado">
                  <StatusBadge status={t.status} />
                </DetailField>
                <DetailField label="Sprint">
                  {t.sprint?.name ?? <span style={{ color: 'var(--text3)' }}>Sin sprint</span>}
                </DetailField>
                <DetailField label="Creado">
                  {formatDate(t.created_at)}
                </DetailField>
                {t.due_date && (
                  <DetailField label="Vence">
                    <span style={{ color: 'var(--c-amber)' }}>{formatDate(t.due_date)}</span>
                  </DetailField>
                )}
              </div>
            </Section>

            {/* History */}
            {t.history && t.history.length > 0 && (
              <Section title="Historial" style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                  {t.history.slice(0, 5).map((h) => (
                    <div
                      key={h.id}
                      className="flex gap-2 py-1"
                      style={{ borderBottom: '1px solid var(--border)' }}
                    >
                      <span style={{ color: 'var(--text3)', flexShrink: 0 }}>
                        {formatRelativeTime(h.created_at)}
                      </span>
                      <span>
                        {h.field_changed} → <strong style={{ color: 'var(--text)' }}>{h.new_value}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function Section({
  title, children, style,
}: { title: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <div
        style={{
          fontSize: 10, fontWeight: 600, letterSpacing: '0.5px',
          textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 8,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      className="flex items-center gap-2 py-1.5"
      style={{ borderBottom: '1px solid var(--border)', fontSize: 12 }}
    >
      <span style={{ color: 'var(--text3)', minWidth: 72, flexShrink: 0 }}>{label}</span>
      <span style={{ color: 'var(--text)', flex: 1 }}>{children}</span>
    </div>
  )
}

function Avatar({ name, userId, size = 24 }: { name: string; userId: string; size?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-full text-white font-semibold flex-shrink-0"
      style={{
        width: size, height: size,
        background: getAvatarColor(userId),
        fontSize: size * 0.38,
      }}
    >
      {getInitials(name)}
    </div>
  )
}

function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    implementation: 'badge-blue',
    support: 'badge-red',
    infrastructure: 'badge-teal',
    bug: 'badge-amber',
  }
  return <span className={`badge ${map[type] ?? 'badge-neutral'}`}>{TICKET_TYPE_LABELS[type as keyof typeof TICKET_TYPE_LABELS] ?? type}</span>
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    backlog: 'badge-neutral',
    todo: 'badge-neutral',
    in_progress: 'badge-blue',
    in_review: 'badge-purple',
    done: 'badge-green',
  }
  return <span className={`badge ${map[status] ?? 'badge-neutral'}`}>{TICKET_STATUS_LABELS[status as keyof typeof TICKET_STATUS_LABELS] ?? status}</span>
}

function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, string> = {
    critical: 'badge-red',
    high: 'badge-amber',
    medium: 'badge-blue',
    low: 'badge-neutral',
  }
  return <span className={`badge ${map[priority] ?? 'badge-neutral'}`}>{TICKET_PRIORITY_LABELS[priority as keyof typeof TICKET_PRIORITY_LABELS] ?? priority}</span>
}

function UploadZone({ ticketId }: { ticketId: string }) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    // TODO: handle upload with attachmentService.upload()
    console.log('Files dropped for ticket', ticketId, e.dataTransfer.files)
  }
  return (
    <div
      className="rounded-lg text-center cursor-pointer"
      style={{
        border: '1.5px dashed var(--border2)',
        padding: '16px',
        fontSize: 12,
        color: 'var(--text3)',
        transition: 'all .15s',
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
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
      <Paperclip size={16} style={{ margin: '0 auto 5px' }} />
      <div>Arrastra archivos o haz clic · Máx 10MB</div>
      <div style={{ fontSize: 10, marginTop: 3, opacity: 0.7 }}>PDF, Word, Excel, imágenes</div>
    </div>
  )
}
