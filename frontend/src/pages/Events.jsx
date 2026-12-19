
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  SkipForward,
  AlertCircle,
  RefreshCw,
  Clock3,
} from 'lucide-react'

import { getEvents, triggerInboxPoll } from '../services/api'

function formatDuration(createdAt, processedAt) {
  if (!processedAt) return 'Pending'

  const seconds = Math.max(
    0,
    Math.round(
      (new Date(processedAt) - new Date(createdAt)) / 1000
    )
  )

  if (seconds < 60) return `${seconds}s`

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return remainingSeconds
    ? `${minutes}m ${remainingSeconds}s`
    : `${minutes}m`
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function StatusBadge({ status }) {
  const styles = {
    processed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    skipped: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    failed: 'bg-red-50 text-red-700 ring-red-600/20',
  }

  const normalizedStatus = status?.toLowerCase() || 'unknown'

  const style = styles[normalizedStatus] ||
    'bg-slate-100 text-slate-600 ring-slate-500/20'

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${style}`}
    >
      {normalizedStatus}
    </span>
  )
}

function SummaryCard({ label, value, icon: Icon, iconColor, iconBg }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <div className={`rounded-lg p-2 ${iconBg}`}>
          <Icon size={19} className={iconColor} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[#17233B]">
        {value}
      </p>
    </div>
  )
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [polling, setPolling] = useState(false)
  const [pollMessage, setPollMessage] = useState('')
  const [filter, setFilter] = useState('all')
  const [lastUpdated, setLastUpdated] = useState(null)

  async function fetchEvents() {
    const data = await getEvents()
    setEvents(data)
    setLastUpdated(new Date())
  }

  async function handlePoll() {
    const confirmed = window.confirm(
      'Check Gmail now? New emails may be processed and automatic replies may be sent.'
    )

    if (!confirmed) return

    setPolling(true)
    setError('')
    setPollMessage('')

    try {
      const result = await triggerInboxPoll()

      await fetchEvents()

      setPollMessage(
        `Inbox check completed. Messages found: ${result.messages_found}`
      )
    } catch (err) {
      setError(err.message || 'Unable to refresh the inbox.')
    } finally {
      setPolling(false)
    }
  }

  useEffect(() => {
    async function loadEvents() {
      try {
        await fetchEvents()
      } catch (err) {
        setError(err.message || 'Unable to load events.')
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
  }, [])

  const stats = useMemo(() => {
    return {
      total: events.length,
      processed: events.filter(
        (event) => event.status?.toLowerCase() === 'processed'
      ).length,
      skipped: events.filter(
        (event) => event.status?.toLowerCase() === 'skipped'
      ).length,
      failed: events.filter(
        (event) => ['failed', 'error'].includes(
          event.status?.toLowerCase()
        )
      ).length,
    }
  }, [events])

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return events

    return events.filter(
      (event) => event.status?.toLowerCase() === filter
    )
  }, [events, filter])

  const filters = [
    { label: 'All events', value: 'all', count: stats.total },
    { label: 'Processed', value: 'processed', count: stats.processed },
    { label: 'Skipped', value: 'skipped', count: stats.skipped },
    { label: 'Failed', value: 'failed', count: stats.failed },
  ]

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={21} className="text-[#17233B]" />

            <h2 className="text-2xl font-bold tracking-tight text-[#17233B]">
              Events
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor incoming email processing and automation activity.
          </p>
        </div>

        <button
          onClick={handlePoll}
          disabled={polling || loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#17233B] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#243653] focus:outline-none focus:ring-2 focus:ring-[#17233B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={polling ? 'animate-spin' : ''}
          />

          {polling ? 'Checking inbox...' : 'Refresh Inbox'}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total events"
          value={stats.total}
          icon={Activity}
          iconColor="text-[#17233B]"
          iconBg="bg-slate-100"
        />

        <SummaryCard
          label="Processed"
          value={stats.processed}
          icon={CheckCircle2}
          iconColor="text-emerald-700"
          iconBg="bg-emerald-50"
        />

        <SummaryCard
          label="Skipped"
          value={stats.skipped}
          icon={SkipForward}
          iconColor="text-amber-700"
          iconBg="bg-amber-50"
        />

        <SummaryCard
          label="Failed"
          value={stats.failed}
          icon={AlertCircle}
          iconColor="text-red-700"
          iconBg="bg-red-50"
        />
      </div>

      {/* Feedback */}
      {pollMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {pollMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Events table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <h3 className="font-bold text-[#17233B]">
              Recent activity
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Email processing history and execution details
            </p>
          </div>

          {lastUpdated && (
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock3 size={14} />
              Updated {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-3 sm:px-6">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                filter === item.value
                  ? 'bg-[#17233B] text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
              <span className="ml-1.5 opacity-70">
                {item.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-slate-500">
            <RefreshCw size={16} className="animate-spin" />
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Activity size={28} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No events yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Events will appear here when emails are processed.
            </p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No {filter} events found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-170 text-left text-sm">

              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Attempts</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Duration</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-4 font-semibold text-[#17233B]">
                      #{event.id}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={event.status} />
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {event.attempts}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDate(event.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-600">
                      {formatDuration(
                        event.created_at,
                        event.processed_at
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {/* Table footer */}
        {!loading && events.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500 sm:px-6">
            Showing {filteredEvents.length} of {events.length} events
          </div>
        )}

      </section>
    </div>
  )
}
