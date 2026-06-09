import { NavLink, Outlet } from 'react-router-dom'

import { Button } from '../components/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'

const dashboardLinks = [
  { to: '/dashboard/queue', label: 'Manage Queue' },
  { to: '/dashboard/overview', label: 'Overview' },
  { to: '/dashboard/services', label: 'Manage Services' },
  { to: '/dashboard/profile', label: 'Salon Profile' },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-[#120d0e] text-stone-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_rgba(249,115,22,0.18),_transparent_24%),radial-gradient(circle_at_0%_20%,_rgba(59,130,246,0.12),_transparent_28%),linear-gradient(180deg,_#120d0e,_#090707)]" />
      <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8">
        <aside className="rounded-[32px] border border-white/10 bg-white/6 p-5 backdrop-blur-xl">
          <div className="border-b border-white/10 pb-5">
            <p className="font-['Space_Grotesk'] text-2xl font-bold text-white">EasySalon</p>
            <p className="mt-2 text-sm text-stone-400">Control every queue movement from one place.</p>
          </div>

          <div className="mt-6 rounded-3xl bg-black/20 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-500">Signed in as</p>
            <p className="mt-2 text-lg font-semibold text-white">{user?.name}</p>
            <p className="text-sm text-stone-400">{user?.email}</p>
          </div>

          <nav className="mt-6 space-y-2">
            {dashboardLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                className={({ isActive }) =>
                  `block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-400 text-stone-950'
                      : 'text-stone-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8">
            <Button variant="secondary" className="w-full" onClick={logout}>
              Logout
            </Button>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="rounded-[32px] border border-white/10 bg-white/6 px-5 py-4 backdrop-blur-xl">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Owner workspace</p>
                <h1 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
                  Welcome back, {user?.name?.split(' ')[0]}
                </h1>
              </div>
              <p className="text-sm text-stone-400">Keep walk-ins moving and your service desk calm.</p>
            </div>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
