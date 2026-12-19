
import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import { supabase } from './lib/supabase'
import { logout } from './services/api'
import NorthpeakLogo from './assets/northpeak-logo.svg'

import Sidebar from './components/Sidebar'
import Events from './pages/Events'
import Tickets from './pages/Tickets'
import KnowledgeBase from './pages/KnowledgeBase'
import Login from './pages/Login'
import AdminAccount from './pages/AdminAccount'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) console.error('Session error:', error)

      setSession(data?.session ?? null)
      setLoading(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function handleLogout() {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F6FA]">
        <p className="text-sm text-slate-500">Loading workspace...</p>
      </div>
    )
  }

  if (!session) return <Login />

  return (
    <div className="flex min-h-screen bg-[#F4F6FA]">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-19 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">

          <div className="flex items-center gap-3">
            <img
              src={NorthpeakLogo}
              alt="Northpeak Living"
              className="h-10 w-10 object-contain"
            />

            <div>
              <p className="text-sm font-semibold tracking-tight text-[#17233B]">
                Customer Support Workspace
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Northpeak Living · Administration
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-[#17233B] transition hover:border-slate-300 hover:bg-slate-50"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </header>

        <div className="mx-auto w-full max-w-[1600px] p-5 sm:p-8">
          <Routes>
            <Route path="/" element={<Events />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/knowledge-base" element={<KnowledgeBase />} />
            <Route path="/account" element={<AdminAccount />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
