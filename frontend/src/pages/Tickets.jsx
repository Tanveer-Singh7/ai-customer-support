import { useEffect, useState } from 'react'
import { getTickets, getTicketMessages } from '../services/api'

export default function Tickets() {
  const [tickets, setTickets] = useState([])
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch all tickets when the page loads
  useEffect(() => {
    async function fetchTickets() {
      try {
        const data = await getTickets()
        setTickets(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
  }, [])

  // Fetch conversation whenever a ticket is selected
  useEffect(() => {
    if (!selectedTicket) return

    async function fetchMessages() {
      setMessagesLoading(true)
      setMessages([])

      try {
        const data = await getTicketMessages(selectedTicket.id)
        setMessages(data)
          // console.log('Messages received:', data)
      } catch (err) {
        setError(err.message)
      } finally {
        setMessagesLoading(false)
      }
    }

    fetchMessages()
  }, [selectedTicket])
  

  return (
    <div>
      <h2 className="text-2xl font-semibold text-slate-900">Tickets</h2>
      <p className="mt-1 text-sm text-slate-500">
        View customer conversations and support requests.
      </p>

      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Ticket list */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-2">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="font-semibold text-slate-800">
              All tickets ({tickets.length})
              {console.log(tickets)}
            </h3>
          </div>

          {loading ? (
            <p className="p-5 text-sm text-slate-500">Loading tickets...</p>
          ) : tickets.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">
              No tickets found yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {tickets.map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => {
                    setError('')
                    setSelectedTicket(ticket)
                  }}
                  className={`w-full p-5 text-left transition hover:bg-slate-50 ${
                    selectedTicket?.id === ticket.id ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-900">
                      Customer  
                      {/* {ticket.customer_email} */}
                    </p>

                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {ticket.status}
                    </span>
                  </div>

                  <p className="mt-2 truncate text-sm text-slate-600">
                    {ticket.subject || 'No subject'}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {ticket.category || 'Uncategorized'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Conversation details */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-3">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="font-semibold text-slate-800">
              Conversation
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {selectedTicket
                ? selectedTicket.subject || 'No subject'
                : 'Select a ticket to view its messages'}
            </p>
          </div>

          {!selectedTicket ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Select a ticket from the list.
            </div>
          ) : messagesLoading ? (
            <p className="p-6 text-sm text-slate-500">
              Loading conversation...
            </p>
          ) : messages.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No messages found for this ticket.
            </p>
          ) : (
            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.direction === 'out' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`w-fit max-w-[85%] rounded-xl p-4 shadow-sm ${
                      message.direction === 'out'
                        ? 'ml-auto bg-slate-900 text-white'
                        : 'mr-auto border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <p className="mb-2 text-xs font-semibold opacity-70">
                      {message.direction === 'out' ? 'AI Support' : "Customer"}
                      {/* {message.direction === 'out' ? 'AI Support' : message.from_address} */}
                    </p>

                    <p className="whitespace-pre-wrap break-word overflow-wrap:anywhere text-sm leading-6">
                      {message.body}
                    </p>

                    <p className="mt-3 text-right text-xs opacity-60">
                      {new Date(message.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}