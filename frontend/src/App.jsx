import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Bell, LogOut } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Events from './pages/Events'
import Tickets from './pages/Tickets'
import KnowledgeBase from './pages/KnowledgeBase'
import Login from './pages/Login'
import { logout, apiRequest } from './services/api'


export default function App() {
  
  const [authenticated, setAuthenticated] = useState(
  () => Boolean(sessionStorage.getItem('support_auth')),
)
  
  function handdleLogout(){
    logout()
    setAuthenticated(false)
  }

  useEffect(() => {
    if (!authenticated) return

    apiRequest('/api/login').catch(() => {
      logout()
      setAuthenticated(false)
    })
  }, [authenticated])

  // Show login page when unauthenticated
  if (!authenticated) {
    return <Login onLogin={() => setAuthenticated(true)} />
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <p className="text-sm font-medium text-slate-800">
              Customer Support Workspace
            </p>
            <p className="text-xs text-slate-500">
              Manage your support operations
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Bell size={20} className="text-slate-500" />

            <button
            onClick={handdleLogout}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              <LogOut size ={17} />
              Logout
            </button>
          </div>
          
        </header>

        <div className="p-8">
          <Routes>
            <Route path="/" element={ <Events/> } />
            <Route path="/tickets" element={ <Tickets/> } />
            <Route path="/knowledge-base" element={ <KnowledgeBase/> } />
          </Routes>
        </div>

      </main>

    </div>
  )
}