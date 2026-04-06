import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import { ticketService } from '@/services/ticketService'
import { QUERY_KEYS } from '@/lib/queryKeys'
import { useUIStore } from '@/store'
import type { CreateTicketForm, TicketFilters, TicketStatus } from '@/types'

// ── LIST ──────────────────────────────────────────────────────────────────────

export function useTickets(filters: TicketFilters = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.tickets.list(filters as Record<string, unknown>),
    queryFn: () => ticketService.getAll(filters),
    staleTime: 30_000,
  })
}

// ── KANBAN (by status for a project/sprint) ───────────────────────────────────

export function useKanbanTickets(projectId: string, sprintId?: string) {
  return useQuery({
    queryKey: sprintId
      ? QUERY_KEYS.tickets.bySprint(sprintId)
      : QUERY_KEYS.tickets.byProject(projectId),
    queryFn: () => ticketService.getByStatus(projectId, sprintId),
    enabled: !!projectId,
    staleTime: 15_000,
  })
}

// ── DETAIL ────────────────────────────────────────────────────────────────────

export function useTicket(id: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.tickets.detail(id!),
    queryFn: () => ticketService.getById(id!),
    enabled: !!id,
    staleTime: 10_000,
  })
}

// ── CREATE ────────────────────────────────────────────────────────────────────

export function useCreateTicket() {
  const queryClient = useQueryClient()
  const closeNewTicket = useUIStore((s) => s.closeNewTicket)

  return useMutation({
    mutationFn: ({ form, reporterId }: { form: CreateTicketForm; reporterId: string }) =>
      ticketService.create(form, reporterId),
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.all })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.stats() })
      toast.success(`Ticket ${ticket.ticket_key} creado`)
      closeNewTicket()
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al crear el ticket')
    },
  })
}

// ── UPDATE STATUS (Kanban drag & drop) ────────────────────────────────────────

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) =>
      ticketService.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.tickets.all })
      const previous = queryClient.getQueriesData({ queryKey: QUERY_KEYS.tickets.all })
      queryClient.setQueriesData({ queryKey: QUERY_KEYS.tickets.all }, (old: unknown) => {
        if (!Array.isArray(old)) return old
        return old.map((t) => (t.id === id ? { ...t, status } : t))
      })
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        context.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
      }
      toast.error('Error al mover el ticket')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.all })
    },
  })
}

// ── UPDATE ────────────────────────────────────────────────────────────────────

export function useUpdateTicket(ticketId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (patch: Parameters<typeof ticketService.update>[1]) =>
      ticketService.update(ticketId, patch),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.detail(ticketId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.all })
      toast.success('Ticket actualizado')
      return updated
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al actualizar el ticket')
    },
  })
}

// ── DELETE ────────────────────────────────────────────────────────────────────

export function useDeleteTicket() {
  const queryClient = useQueryClient()
  const closeTicketDetail = useUIStore((s) => s.closeTicketDetail)

  return useMutation({
    mutationFn: (id: string) => ticketService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tickets.all })
      closeTicketDetail()
      toast.success('Ticket eliminado')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Error al eliminar el ticket')
    },
  })
}
