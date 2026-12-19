
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Save,
  BookOpen,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileText,
  AlertTriangle,
} from 'lucide-react'

import {
  getKnowledgeBase,
  updateKnowledgeBaseEntry,
} from '../services/api'

function formatDate(value) {
  if (!value) return 'Not available'

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function getSectionLabel(section) {
  return (section || 'other')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export default function KnowledgeBase() {
  const [entries, setEntries] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load entries and select the first entry
  useEffect(() => {
    let ignore = false

    async function fetchEntries() {
      try {
        const data = await getKnowledgeBase()

        if (ignore) return

        setEntries(data)

        if (data.length > 0) {
          setSelectedId(data[0].id)
          setTitle(data[0].title)
          setContent(data[0].content)
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load knowledge base.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchEntries()

    return () => {
      ignore = true
    }
  }, [])

  const selectedEntry = entries.find(
    (entry) => entry.id === selectedId
  )

  const hasChanges = Boolean(
    selectedEntry &&
    (
      title !== selectedEntry.title ||
      content !== selectedEntry.content
    )
  )

  // Search entries
  const filteredEntries = useMemo(() => {
    const query = search.toLowerCase().trim()

    return entries.filter((entry) =>
      `${entry.title} ${entry.section} ${entry.content}`
        .toLowerCase()
        .includes(query)
    )
  }, [entries, search])

  // Group entries by section
  const groupedEntries = useMemo(() => {
    return filteredEntries.reduce((groups, entry) => {
      const section = entry.section || 'other'

      if (!groups[section]) {
        groups[section] = []
      }

      groups[section].push(entry)

      return groups
    }, {})
  }, [filteredEntries])

  function selectEntry(entry) {
    if (entry.id === selectedId) return

    if (
      hasChanges &&
      !window.confirm(
        'You have unsaved changes. Discard them and open another entry?'
      )
    ) {
      return
    }

    setSelectedId(entry.id)
    setTitle(entry.title)
    setContent(entry.content)
    setError('')
    setSuccess('')
  }

  async function handleSave(event) {
    event.preventDefault()

    if (!selectedId || !hasChanges) return

    if (!title.trim() || !content.trim()) {
      setError('Title and content cannot be empty.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const updated = await updateKnowledgeBaseEntry(
        selectedId,
        title.trim(),
        content.trim()
      )

      setEntries((current) =>
        current.map((entry) =>
          entry.id === updated.id ? updated : entry
        )
      )

      setTitle(updated.title)
      setContent(updated.content)

      setSuccess('Knowledge base entry updated successfully.')
    } catch (err) {
      setError(err.message || 'Unable to save changes.')
    } finally {
      setSaving(false)
    }
  }

  async function handleRefresh() {
    if (
      hasChanges &&
      !window.confirm(
        'Refreshing will discard your unsaved changes. Continue?'
      )
    ) {
      return
    }

    setRefreshing(true)
    setError('')
    setSuccess('')

    try {
      const data = await getKnowledgeBase()

      setEntries(data)

      const currentEntry =
        data.find((entry) => entry.id === selectedId) || data[0]

      if (currentEntry) {
        setSelectedId(currentEntry.id)
        setTitle(currentEntry.title)
        setContent(currentEntry.content)
      } else {
        setSelectedId(null)
        setTitle('')
        setContent('')
      }

      setSuccess('Knowledge base refreshed successfully.')
    } catch (err) {
      setError(err.message || 'Unable to refresh knowledge base.')
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen size={21} className="text-[#17233B]" />

            <h2 className="text-2xl font-bold tracking-tight text-[#17233B]">
              Knowledge Base
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage the information and instructions used by your AI support agent.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || refreshing || saving}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />

          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <RefreshCw size={17} className="animate-spin" />
          Loading knowledge base...
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <BookOpen size={32} className="mx-auto text-slate-300" />

          <p className="mt-3 font-semibold text-[#17233B]">
            No knowledge base entries found
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Add entries to your database before editing them here.
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-5">

          {/* Entry list */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">

            <div className="border-b border-slate-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#17233B]">
                    Knowledge entries
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {entries.length} documented entries
                  </p>
                </div>

                <div className="rounded-lg bg-slate-100 p-2">
                  <FileText size={18} className="text-[#17233B]" />
                </div>
              </div>

              <div className="relative mt-5">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search knowledge entries..."
                  aria-label="Search knowledge entries"
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
                />
              </div>
            </div>

            <div className="max-h-180 divide-y divide-slate-100 overflow-y-auto">

              {Object.keys(groupedEntries).length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">
                  No matching entries found.
                </p>
              ) : (
                Object.entries(groupedEntries).map(([section, sectionEntries]) => (
                  <div key={section}>

                    <div className="bg-slate-50/80 px-4 py-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {getSectionLabel(section)}
                      </p>
                    </div>

                    {sectionEntries.map((entry) => {
                      const isSelected = selectedId === entry.id

                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => selectEntry(entry)}
                          aria-pressed={isSelected}
                          className={`relative w-full border-t border-slate-100 px-4 py-4 text-left transition-colors ${
                            isSelected
                              ? 'bg-[#F4F6FA]'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute bottom-3 left-0 top-3 w-0.75 rounded-r-full bg-[#D9A441]" />
                          )}

                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#17233B]">
                              {entry.title}
                            </p>

                            {isSelected && (
                              <span className="shrink-0 text-[10px] font-semibold text-[#17233B]">
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                            {entry.content}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-500">
              Showing {filteredEntries.length} of {entries.length} entries
            </div>
          </section>

          {/* Editor */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-3">

            {selectedEntry ? (
              <form onSubmit={handleSave}>

                {/* Editor heading */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-5">
                  <div>
                    <h3 className="font-bold text-[#17233B]">
                      Edit knowledge entry
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Section: {getSectionLabel(selectedEntry.section)}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      saving ||
                      !hasChanges ||
                      !title.trim() ||
                      !content.trim()
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#17233B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#243653] focus:outline-none focus:ring-2 focus:ring-[#17233B] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Save size={16} />

                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>

                <div className="space-y-6 p-5 sm:p-6">

                  {/* Entry information */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-600">
                        Entry #{selectedEntry.id}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        Last updated: {formatDate(selectedEntry.updated_at)}
                      </p>
                    </div>

                    {hasChanges ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                        <AlertTriangle size={14} />
                        Unsaved changes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 size={14} />
                        Up to date
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <div>
                    <label
                      htmlFor="knowledge-title"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Entry title
                    </label>

                    <input
                      id="knowledge-title"
                      value={title}
                      onChange={(event) => {
                        setTitle(event.target.value)
                        setSuccess('')
                      }}
                      required
                      maxLength={200}
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-[#17233B] outline-none transition focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
                    />
                  </div>

                  {/* Content */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="knowledge-content"
                        className="block text-sm font-semibold text-slate-700"
                      >
                        Instructions and content
                      </label>

                      <span className="text-xs text-slate-400">
                        {content.length.toLocaleString()} characters
                      </span>
                    </div>

                    <textarea
                      id="knowledge-content"
                      value={content}
                      onChange={(event) => {
                        setContent(event.target.value)
                        setSuccess('')
                      }}
                      required
                      rows={20}
                      className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3.5 py-3 text-sm leading-7 text-slate-700 outline-none transition focus:border-[#17233B] focus:ring-2 focus:ring-[#17233B]/10"
                    />

                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      Changes are saved directly to your Supabase Knowledge Base table.
                    </p>
                  </div>

                </div>
              </form>
            ) : (
              <div className="flex min-h-100 flex-col items-center justify-center px-6 text-center">
                <BookOpen size={30} className="text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Select an entry to edit
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Choose a knowledge entry from the left panel.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
