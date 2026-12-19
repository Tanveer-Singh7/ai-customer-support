
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Inbox,
  MessageSquare,
  UserRound,
  Clock3,
  RefreshCw,
} from 'lucide-react'

import { getTickets, getTicketMessages } from '../services/api'

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function StatusBadge({ status }) {
  const normalized = status?.toLowerCase() || 'unknown'

  const styles = {
    answered: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    open: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    escalated: 'bg-red-50 text-red-700 ring-red-600/20',
    closed: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        styles[normalized] ||
        'bg-slate-100 text-slate-600 ring-slate-500/20'
      }`}
    >
      {normalized}
    </span>
  )
}

export default function Tickets() {
  const [tickets, setTickets] = useState([])
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [messages, setMessages] = useState([])

  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)

  const [error, setError] = useState('')
  const [messagesError, setMessagesError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Fetch tickets
  useEffect(() => {
    async function fetchTickets() {
      try {
        const data = await getTickets()

        setTickets(data)

        if (data.length > 0) {
          setSelectedTicket(data[0])
        }
      } catch (err) {
        setError(err.message || 'Unable to load tickets.')
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
  }, [])

  // Fetch conversation for selected ticket
  useEffect(() => {
    if (!selectedTicket) return

    let active = true

    async function fetchMessages() {
      setMessagesLoading(true)
      setMessagesError('')
      setMessages([])

      try {
        const data = await getTicketMessages(selectedTicket.id)

        if (active) {
          setMessages(data)
        }
      } catch (err) {
        if (active) {
          setMessagesError(
            err.message || 'Unable to load conversation.'
          )
        }
      } finally {
        if (active) {
          setMessagesLoading(false)
        }
      }
    }

    fetchMessages()

    return () => {
      active = false
    }
  }, [selectedTicket])

  // Generate filters from actual API statuses
  const statuses = useMemo(() => {
    return [...new Set(
      tickets.map((ticket) => ticket.status?.toLowerCase() || 'unknown')
    )].sort()
  }, [tickets])

  // Search and filter tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const query = search.toLowerCase()

      const matchesSearch =
        String(ticket.id).includes(query) ||
        (ticket.subject || '').toLowerCase().includes(query) ||
        (ticket.category || '').toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' ||
        (ticket.status?.toLowerCase() || 'unknown') === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [tickets, search, statusFilter])

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div>
        <div className="flex items-center gap-2">
          <Inbox size={21} className="text-[#17233B]" />

          <h2 className="text-2xl font-bold tracking-tight text-[#17233B]">
            Tickets
          </h2>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Manage customer conversations and support requests.
        </p>
      </div>

      {/* Page error */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Ticket workspace */}
      <div className="grid items-start gap-5 lg:grid-cols-5">

        {/* Ticket list */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

          <div className="border-b border-slate-200 px-5 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#17233B]">
                  All tickets
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {tickets.length} support requests
                </p>
              </div>

              <div className="rounded-lg bg-slate-100 p-2">
                <Inbox size={18} className="text-[#17233B]" />
              </div>
            </div>

            {/* Search */}
            <div className="relative mt-5">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tickets..."
                aria-label="Search tickets"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
              />
            </div>

            {/* Status filters */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === 'all'
                    ? 'bg-[#17233B] text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                All
              </button>

              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    statusFilter === status
                      ? 'bg-[#17233B] text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Ticket items */}
          <div className="max-h-180 divide-y divide-slate-100 overflow-y-auto">

            {loading ? (
              <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500">
                <RefreshCw size={16} className="animate-spin" />
                Loading tickets...
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Inbox size={26} className="mx-auto text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-700">
                  No tickets found
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Try changing your search or filter.
                </p>
              </div>
            ) : (
              filteredTickets.map((ticket) => {
                const isSelected = selectedTicket?.id === ticket.id

                return (
                  <button
                    key={ticket.id}
                    onClick={() => {
                      setSelectedTicket(ticket)
                    }}
                    aria-pressed={isSelected}
                    className={`relative w-full p-4 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#F4F6FA]'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute bottom-3 left-0 top-3 w-0.75 rounded-r-full bg-[#D9A441]" />
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-400">
                          TICKET #{ticket.id}
                        </p>

                        <p className="mt-1 truncate text-sm font-semibold text-[#17233B]">
                          {ticket.subject || 'No subject'}
                        </p>
                      </div>

                      <StatusBadge status={ticket.status} />
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                        <UserRound size={14} className="shrink-0" />
                        <span className="truncate">
                          {ticket.customer_email || 'Customer'}
                        </span>
                      </div>

                      <span className="shrink-0 text-[11px] text-slate-400">
                        {ticket.category || 'Uncategorized'}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-400">
                      Updated {formatDate(ticket.updated_at)}
                    </p>
                  </button>
                )
              })
            )}
          </div>

          {!loading && (
            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
              Showing {filteredTickets.length} of {tickets.length} tickets
            </div>
          )}
        </section>

        {/* Conversation panel */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-3">

          {/* Conversation header */}
          <div className="border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MessageSquare size={18} className="text-[#17233B]" />

                  <h3 className="font-bold text-[#17233B]">
                    Conversation
                  </h3>
                </div>

                {selectedTicket ? (
                  <>
                    <p className="mt-2 truncate text-sm font-medium text-slate-700">
                      {selectedTicket.subject || 'No subject'}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Ticket #{selectedTicket.id}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Select a ticket to view its conversation.
                  </p>
                )}
              </div>

              {selectedTicket && (
                <StatusBadge status={selectedTicket.status} />
              )}
            </div>

            {selectedTicket?.category && (
              <div className="mt-3">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {selectedTicket.category}
                </span>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="min-h-100 max-h-180 space-y-5 overflow-y-auto bg-[#FAFBFD] p-5 sm:p-6">

            {!selectedTicket ? (
              <div className="flex min-h-87.5 flex-col items-center justify-center text-center">
                <div className="rounded-xl bg-slate-100 p-4">
                  <MessageSquare size={26} className="text-slate-400" />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-700">
                  No conversation selected
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Choose a ticket from the list to view its messages.
                </p>
              </div>
            ) : messagesLoading ? (
              <div className="flex min-h-87.5 items-center justify-center gap-2 text-sm text-slate-500">
                <RefreshCw size={16} className="animate-spin" />
                Loading conversation...
              </div>
            ) : messagesError ? (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {messagesError}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex min-h-87.5 flex-col items-center justify-center text-center">
                <MessageSquare size={26} className="text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-700">
                  No messages found
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  There are no conversation messages for this ticket.
                </p>
              </div>
            ) : (
              messages.map((message) => {
                const isOutgoing = message.direction === 'out'

                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isOutgoing ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`w-fit max-w-[90%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[80%] ${
                        isOutgoing
                          ? 'rounded-br-sm bg-[#17233B] text-white'
                          : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <div
                          className={`rounded-full p-1 ${
                            isOutgoing
                              ? 'bg-white/10'
                              : 'bg-slate-100'
                          }`}
                        >
                          {isOutgoing ? (
                            <MessageSquare size={13} />
                          ) : (
                            <UserRound size={13} />
                          )}
                        </div>

                        <p className="text-xs font-semibold">
                          {isOutgoing
                            ? 'Northpeak Living Support'
                            : 'Customer'}
                        </p>
                      </div>

                      <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
                        {message.body}
                      </p>

                      <p
                        className={`mt-3 text-right text-[11px] ${
                          isOutgoing
                            ? 'text-slate-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {formatDate(message.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Conversation footer */}
          {selectedTicket && (
            <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-5 py-3 text-xs text-slate-400">
              <Clock3 size={14} />
              Ticket created {formatDate(selectedTicket.created_at)}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}