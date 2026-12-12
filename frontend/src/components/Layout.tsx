import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-semibold ${isActive ? 'bg-ink text-paper' : 'hover:bg-ink/10'}`

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2 font-display font-extrabold text-xl">
            <span className="grid place-items-center size-8 rounded-md bg-signal text-ink">F</span>
            FixIt
          </NavLink>
          <nav className="flex gap-1">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/reports" end className={linkClass}>
              Reports
            </NavLink>
            <NavLink to="/reports/new" className="ml-1 rounded-md bg-signal px-3 py-2 text-sm font-semibold text-ink">
              Report a problem
            </NavLink>
            {user ? (
              <>
                <NavLink to="/admin" className={linkClass}>
                  Dashboard
                </NavLink>
                <button onClick={logout} className="px-3 py-2 rounded-md text-sm font-semibold hover:bg-ink/10">
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/admin/login" className={linkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-line py-6 text-sm text-ink/70">
        <p className="mx-auto max-w-5xl px-4">
          FixIt supports UN Sustainable Development Goals 6 (clean water and sanitation) and 11
          (sustainable cities and communities).
        </p>
      </footer>
    </div>
  )
}
