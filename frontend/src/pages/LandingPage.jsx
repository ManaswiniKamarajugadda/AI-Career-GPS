import { Link } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  FileText,
  AlertCircle,
  TrendingUp,
  Map,
  DollarSign,
  Play,
  Compass
} from 'lucide-react'
import CareerGalaxy from '../components/CareerGalaxy'

export default function LandingPage() {
  const features = [
    {
      title: 'Resume Intelligence',
      desc: 'Instant ATS parsing, keyword analysis, and actionable score optimizations.',
      icon: FileText,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
    },
    {
      title: 'Skill Gap Analyzer',
      desc: 'Compare your skills against active real-world market job requirements.',
      icon: AlertCircle,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
    },
    {
      title: 'Career Predictor',
      desc: 'Deep analytical models predicting the top 5 most suitable career paths.',
      icon: TrendingUp,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
    },
    {
      title: 'Learning Roadmap',
      desc: 'Generates customized week-by-week timeline guides with milestones.',
      icon: Map,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    },
    {
      title: 'Salary Forecasting',
      desc: 'Interactive skill simulations predicting growth trends and income spikes.',
      icon: DollarSign,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    }
  ]

  const steps = [
    { step: '01', title: 'Parse Resume', desc: 'Extract baseline capabilities instantly.' },
    { step: '02', title: 'Compare Stack', desc: 'Identify critical gap requirements.' },
    { step: '03', title: 'Plot Paths', desc: 'Check probability and compensation trends.' },
    { step: '04', title: 'Upskill Smart', desc: 'Execute customized weekly roadmap goals.' },
    { step: '05', title: 'Apply Directly', desc: 'Locate top matching vacancies and lock offers.' }
  ]

  return (
    <div className="relative z-10 w-full overflow-hidden min-h-screen flex flex-col items-center select-none" style={{ color: 'var(--theme-text-primary)' }}>
      
      {/* Background Neon Glows */}
      <div className="absolute top-[-200px] left-[15%] w-[600px] h-[600px] bg-brand-primary/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[400px] right-[10%] w-[500px] h-[500px] bg-brand-secondary/8 rounded-full blur-[130px] pointer-events-none" />

      {/* Hero Section */}
      <section className="w-full max-w-7xl px-6 md:px-12 pt-20 pb-12 text-center flex flex-col items-center relative z-10">
        
        {/* Glow announcement badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full glass border border-brand-primary/20 text-xs text-brand-accent mb-6 font-semibold animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Career GPS V2.0 – Immersive 3D Space Edition</span>
        </div>

        <h1 className="font-space text-5xl md:text-8xl font-extrabold tracking-tight max-w-5xl mb-6 leading-[1.05]">
          Navigate Your Future with <br />
          <span className="text-gradient">AI Career GPS</span>
        </h1>

        <p className="text-lg md:text-xl max-w-3xl mb-10 leading-relaxed font-sans" style={{ color: 'var(--theme-text-secondary)' }}>
          Discover ideal career paths, identify skill gaps, predict salaries, and unlock opportunities through intelligent, interactive 3D navigation and real-time market intelligence.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-16">
          <Link
            to="/register"
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold px-8 py-4.5 rounded-2xl shadow-xl hover:shadow-brand-primary/25 hover:scale-[1.03] transition-all duration-300 group cursor-pointer text-sm tracking-wide font-space"
          >
            <span>Start Career Analysis</span>
            <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a
            href="#galaxy"
            className="w-full sm:w-auto flex items-center justify-center space-x-2 border border-[var(--theme-border)] hover:border-brand-primary/45 px-8 py-4.5 rounded-2xl transition-all text-sm font-bold hover:bg-[var(--theme-surface-hover)] font-space cursor-pointer"
            style={{ background: 'var(--theme-input-bg)', color: 'var(--theme-text-secondary)' }}
          >
            <Play className="w-4 h-4 text-brand-accent" />
            <span>Explore 3D Galaxy</span>
          </a>
        </div>
      </section>

      {/* 3D Career Galaxy Interactive Component */}
      <section id="galaxy" className="w-full max-w-7xl px-6 md:px-12 pb-20 relative z-10 scroll-mt-24">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-5xl font-extrabold font-space mb-3">
            3D AI Career Galaxy
          </h2>
          <p className="max-w-2xl mx-auto text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            Each orbiting planet represents a high-growth engineering domain. Select a planet node to fly close and reveal its customized learning roadmaps.
          </p>
        </div>

        {/* R3F Component */}
        <CareerGalaxy />
      </section>


      {/* Feature Capabilities Grid */}
      <section className="w-full max-w-7xl px-6 md:px-12 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold font-space mb-3">Enterprise Core Intelligence</h2>
          <p className="max-w-2xl mx-auto text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
            Empowering professionals with full-scope career navigation, gaps scanning, and simulated hiring telemetry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((f, idx) => (
            <div key={idx} className="glass-card p-8 rounded-3xl border hover:border-brand-primary/30 transition-all duration-300 relative group glow-card">
              <div className={`p-3.5 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 border ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold font-space mb-2" style={{ color: 'var(--theme-text-primary)' }}>{f.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works Module */}
      <section className="w-full max-w-7xl px-6 md:px-12 py-20">
        <div className="glass p-8 md:p-16 rounded-3xl border border-white/5 relative overflow-hidden bg-gradient-radial">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-extrabold font-space mb-3">System Blueprint</h2>
            <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>Five steps to scan, analyze, upskill and lock vacancies.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="flex flex-col items-center md:items-start text-center md:text-left relative">
                <span className="text-4xl font-extrabold font-space text-brand-primary/20 mb-3">{s.step}</span>
                <h4 className="font-bold mb-1 text-sm" style={{ color: 'var(--theme-text-primary)' }}>{s.title}</h4>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-secondary)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t py-10 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between max-w-7xl mt-12"
        style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text-muted)' }}>
        <div className="flex items-center space-x-2 mb-4 md:mb-0">
          <Compass className="w-5 h-5 text-brand-primary" />
          <span className="font-bold text-sm text-[var(--theme-text-primary)] font-space">AI Career GPS</span>
        </div>
        <div className="text-[11px]">
          © {new Date().getFullYear()} AI Career GPS. All Rights Reserved. Built with React Three Fiber, Recharts, FastAPI & Groq.
        </div>
      </footer>
    </div>
  )
}
