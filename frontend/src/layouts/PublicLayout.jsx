import { NavLink, Outlet } from 'react-router-dom'

import { Button } from '../components/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
]

export function PublicLayout() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-[#140f10] text-stone-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.18),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(14,165,233,0.12),_transparent_24%),linear-gradient(180deg,_#140f10,_#0b0909)]" />
      <header className="border-b border-white/8 bg-black/15 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-lg font-black text-stone-950">
              E
            </div>
            <div>
              <p className="font-['Space_Grotesk'] text-lg font-bold tracking-tight text-white">
                EasySalon
              </p>
              <p className="text-xs uppercase tracking-[0.32em] text-stone-400">
                Queue clarity
              </p>
            </div>
          </NavLink>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm transition ${isActive ? 'text-white' : 'text-stone-400 hover:text-stone-100'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {isAuthenticated ? (
            <NavLink to="/dashboard" className="hidden md:inline-flex">
              <Button>Go to dashboard</Button>
            </NavLink>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
