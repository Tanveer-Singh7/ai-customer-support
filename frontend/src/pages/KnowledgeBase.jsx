import {useEffect, useMemo, useState } from 'react'
import { Search, Save, BookOpen, RefreshCw } from 'lucide-react'
import {
  getKnowledgeBase,
  updateKnowledgeBaseEntry,
} from '../services/api'

export default function KnowledgeBase() {
  const [entries, setEntries] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(()=> {
    let ignore = false
    async function fetchEntries() {
      try{
        const data = await getKnowledgeBase()

        if (ignore) return
        setEntries(data)

        if (data.length > 0){
          setSelectedId(data[0].id)
          setTitle(data[0].content)
          setContent[data[0].content]
        }
      }catch(err){
        if (!ignore){
          setError(err.message)
        }
      }finally{
        if(!ignore){
          setLoading(false)
        }
      }
      }
      fetchEntries()
      return () => {
        ignore = true
    }
  }, [])

  const filteredEntries = useMemo(() => {
    const query = search.toLowerCase().trim()

    return entries.filter((entry) =>
      `${entry.title} ${entry.section}`.toLowerCase().includes(query),
    )
  }, [entries, search])

  function selectEntry(entry) {
    setSelectedId(entry.id)
    setTitle(entry.title)
    setContent(entry.content)
    setError('')
    setSuccess('')
  }

  async function handleSave(event) {
    event.preventDefault()

    if (!selectedId) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const updated = await updateKnowledgeBaseEntry(
        selectedId,
        title.trim(),
        content.trim(),
      )

      setEntries((current) =>
        current.map((entry) =>
          entry.id === updated.id ? updated : entry,
        ),
      )

      setTitle(updated.title)
      setContent(updated.content)
      setSuccess('Knowledge base entry updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleRefresh() {
  setLoading(true)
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
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

  const selectedEntry = entries.find(
    (entry) => entry.id === selectedId,
  )

  const hasChanges =
    selectedEntry &&
    (title !== selectedEntry.title || content !== selectedEntry.content)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Knowledge Base
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage the information used by your AI support agent.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">
          Loading knowledge base...
        </p>
      ) : entries.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <BookOpen className="mx-auto text-slate-400" size={32} />
          <p className="mt-3 font-medium text-slate-800">
            No knowledge base entries found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Add entries to your database before editing them here.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          {/* Entry list */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-2">
            <div className="border-b border-slate-200 p-4">
              <h3 className="font-semibold text-slate-800">
                Entries ({entries.length})
              </h3>

              <div className="relative mt-3">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search entries..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto">
              {filteredEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => selectEntry(entry)}
                  className={`w-full p-4 text-left transition hover:bg-slate-50 ${
                    selectedId === entry.id ? 'bg-slate-50' : ''
                  }`}
                >
                  <p className="text-sm font-medium text-slate-800">
                    {entry.title}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    {entry.section}
                  </p>
                </button>
              ))}

              {filteredEntries.length === 0 && (
                <p className="p-5 text-sm text-slate-500">
                  No matching entries found.
                </p>
              )}
            </div>
          </section>

          {/* Editor */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-3">
            {selectedEntry ? (
              <form onSubmit={handleSave}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Edit entry
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Section: {selectedEntry.section}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={saving || !hasChanges || !title.trim() || !content.trim()}
                    className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Title
                    </label>
                    <input
                      value={title}
                      onChange={(event) => {
                        setTitle(event.target.value)
                        setSuccess('')
                      }}
                      required
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Content
                    </label>
                    <textarea
                      value={content}
                      onChange={(event) => {
                        setContent(event.target.value)
                        setSuccess('')
                      }}
                      required
                      rows={18}
                      className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm leading-6 outline-none focus:border-slate-500"
                    />
                    <p className="mt-2 text-xs text-slate-400">
                      Changes are saved directly to your Supabase database.
                    </p>
                  </div>
                </div>
              </form>
            ) : (
              <p className="p-8 text-sm text-slate-500">
                Select an entry to edit.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}