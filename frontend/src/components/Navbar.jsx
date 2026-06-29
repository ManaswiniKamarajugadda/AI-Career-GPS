import { Link, useNavigate } from 'react-router-dom'
import { Compass, Sun, Moon, LogOut, Shield } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function Navbar() {
  const { token, user, theme, toggleTheme, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b py-4 px-6 md:px-12 flex items-center justify-between border-[var(--theme-glass-border)] bg-[var(--theme-glass-bg)] backdrop-blur-md">
      {/* Brand */}
      <Link to="/" className="flex items-center space-x-2 font-space font-bold text-xl tracking-tight"
        style={{ color: 'var(--theme-text-primary)' }}>
        <Compass className="w-6 h-6 text-brand-primary animate-spin-slow" />
        <span className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent bg-clip-text text-transparent font-extrabold tracking-wide">
          AI Career GPS
        </span>
      </Link>

      {/* Center Link / Dashboard indicator */}
      {token && (
        <div className="hidden md:flex items-center space-x-6">
          <Link to="/dashboard"
            className="text-sm font-medium transition-colors hover:text-brand-primary"
            style={{ color: 'var(--theme-text-secondary)' }}>
            User Workspace
          </Link>
          {user?.email === 'admin@aicg.com' && (
            <Link to="/admin" className="flex items-center text-brand-accent hover:text-brand-secondary text-sm font-medium transition-colors">
              <Shield className="w-4 h-4 mr-1" /> Admin Panel
            </Link>
          )}
        </div>
      )}

      {/* Right side controls */}
      <div className="flex items-center space-x-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border transition-all duration-200"
          style={{
            background: 'var(--theme-input-bg)',
            borderColor: 'var(--theme-input-border)',
            color: 'var(--theme-text-secondary)'
          }}
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {token ? (
          <div className="flex items-center space-x-3">
            <span className="text-sm hidden sm:inline" style={{ color: 'var(--theme-text-secondary)' }}>
              Welcome, <strong style={{ color: 'var(--theme-text-primary)' }}>{user?.name}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-sm font-medium transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-medium px-4 py-2 transition-colors hover:text-brand-primary"
              style={{ color: 'var(--theme-text-secondary)' }}
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-brand-primary hover:bg-brand-secondary text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-brand-primary/25"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

