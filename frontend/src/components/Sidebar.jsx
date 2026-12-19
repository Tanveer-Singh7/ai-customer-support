
import { NavLink } from 'react-router-dom'
import {
  Activity,
  Inbox,
  BookOpen,
  UserRound,
} from 'lucide-react'

import NorthpeakLogo from '../assets/northpeak-logo.svg'

const links = [
  { to: '/', label: 'Events', icon: Activity },
  { to: '/tickets', label: 'Tickets', icon: Inbox },
  { to: '/knowledge-base', label: 'Knowledge Base', icon: BookOpen },
  { to: '/account', label: 'Admin Account', icon: UserRound },
]

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">

      {/* Brand */}
      <div className="flex h-19 shrink-0 items-center gap-3 border-b border-slate-200 px-5">
        <img
          src={NorthpeakLogo}
          alt="Northpeak Living"
          className="h-11 w-11 shrink-0 object-contain"
        />

        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold tracking-tight text-[#17233B]">
            Northpeak Living
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Support Dashboard
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-7">

        <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
          Workspace
        </p>

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-[#F0F3F8] text-[#17233B]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#17233B]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute bottom-2 left-0 top-2 w-0.75 rounded-r-full bg-[#D9A441]" />
                )}

                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={isActive ? 'text-[#17233B]' : 'text-slate-400 group-hover:text-[#17233B]'}
                />

                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 px-5 py-5">
        <p className="text-xs font-semibold text-[#17233B]">
          AI Customer Support
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          Version 1.0 · Northpeak Living
        </p>
      </div>

    </aside>
  )
}
