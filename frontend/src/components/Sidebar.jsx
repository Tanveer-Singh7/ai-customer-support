import { NavLink } from 'react-router-dom'
import { Activity, Inbox, BookOpen, Headset } from 'lucide-react'

const links = [
  { to: '/', label: 'Events', icon: Activity },
  { to: '/tickets', label: 'Tickets', icon: Inbox },
  { to: '/knowledge-base', label: 'Knowledge Base', icon: BookOpen },
]

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="rounded-lg bg-slate-900 p-2 text-white">
          <Headset size={21} />
        </div>
        <div>
          <h1 className="font-semibold text-slate-900">Northpeak Living</h1>
          <p className="text-xs text-slate-500">Support Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <p className="text-xs text-slate-400">AI Customer Support</p>
        <p className="mt-1 text-xs text-slate-500">Version 1.0</p>
      </div>
    </aside>
  )
}