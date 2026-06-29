import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  AlertCircle,
  TrendingUp,
  Map,
  Briefcase,
  DollarSign,
  Zap,
  PlayCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const modules = [
    { name: 'Dashboard Home', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Intelligence', path: '/modules/resume', icon: FileText },
    { name: 'Skill Gap Analyzer', path: '/modules/skills', icon: AlertCircle },
    { name: 'Career Predictor', path: '/modules/careers', icon: TrendingUp },
    { name: 'Learning Roadmap', path: '/modules/roadmaps', icon: Map },
    { name: 'Job Recommendations', path: '/modules/jobs', icon: Briefcase },
    { name: 'Salary Predictor', path: '/modules/salary', icon: DollarSign },
    { name: 'Industry Trends', path: '/modules/trends', icon: Zap },
    { name: 'Future Career Sim', path: '/modules/simulator', icon: PlayCircle }
  ]

  return (
    <aside
      className={`glass border-r border-[var(--theme-glass-border)] p-4 flex flex-col space-y-4 shrink-0 transition-all duration-300 relative z-30 ${
        isCollapsed
          ? 'w-full md:w-20 md:items-center'
          : 'w-full md:w-64'
      } md:min-h-[calc(100vh-73px)] bg-[var(--theme-glass-bg)] backdrop-blur-xl`}
    >
      {/* Header and Toggle Button */}
      <div className="flex items-center justify-between w-full px-2">
        {!isCollapsed && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--theme-text-muted)] font-space">
            Navigation
          </span>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-brand-primary/45 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors cursor-pointer hidden md:block"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav list */}
      <nav className="flex-1 space-y-1 w-full overflow-y-auto max-h-[300px] md:max-h-none pr-1">
        {modules.map((m, idx) => (
          <NavLink
            key={idx}
            to={m.path}
            end={m.path === '/dashboard'}
            title={isCollapsed ? m.name : undefined}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide font-space transition-all cursor-pointer ${
                isActive
                  ? 'bg-brand-primary/15 text-brand-accent border-l-2 border-brand-accent font-bold shadow-inner'
                  : 'text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-surface-hover)]'
              }`
            }
          >
            <m.icon className="w-4.5 h-4.5 shrink-0" />
            {!isCollapsed && (
              <span className="truncate transition-opacity duration-200 opacity-100">
                {m.name}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
