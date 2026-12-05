import { useEffect, useState } from 'react'
import { getEvents, triggerInboxPoll } from '../services/api'
import { RefreshCw} from 'lucide-react'


export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [polling, setPolling] = useState(false)
  const [pollMessage, setPollMessage] = useState('')
  
  async function handlePoll() {
    const confirmed = window.confirm(
      'Check Gmail now? new emails may be processed and automatic replies may be sent'
    )    
    if (!confirmed) return

    setPolling(true)
    setPollMessage('')
    try{
      const result = await triggerInboxPoll()
      setPollMessage(
        `Inbox check completed. Message found: ${result.messages_found}`
      )

      const updatedEvents = await getEvents()
      setEvents(updatedEvents)
    }catch (err){
      setError(err.message)
    }finally{
      setPolling(false)
    }
  }
  
  useEffect(() => {
    async function fetchEvents() {
      try {
        const data = await getEvents()
        setEvents(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  
  return (
  <div>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Events</h2>
        <p className="mt-1 text-sm text-slate-500">
          Monitor incoming email processing and automation activity.
        </p>
      </div>

      <button
        onClick={handlePoll}
        disabled={polling || loading}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw
          size={16}
          className={polling ? 'animate-spin' : ''}
        />
        {polling ? 'Checking inbox...' : 'Refresh Inbox'}
      </button>
    </div>

    {pollMessage && (
      <p className="mt-4 text-sm text-emerald-600">{pollMessage}</p>
    )}

    {loading && (
      <p className="mt-6 text-slate-500">Loading events...</p>
    )}

    {error && (
      <p className="mt-6 text-red-600">{error}</p>
    )}

    {!loading && !error && (
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-semibold text-slate-800">
            Recent events ({events.length})
          </h3>
        </div>

        {events.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No events found yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Message ID</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Attempts</th>
                  <th className="px-6 py-3">Created</th>
                  <th className="px-6 py-3">Error</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50">
                    <td className="max-w-56 truncate px-6 py-4 font-mono text-xs text-slate-600">
                      {event.gmail_message_id}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {event.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {event.attempts}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {new Date(event.created_at).toLocaleString()}
                    </td>

                    <td className="max-w-56 truncate px-6 py-4 text-red-600">
                      {event.error || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )}
  </div>
)
}