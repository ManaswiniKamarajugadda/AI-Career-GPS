import React from 'react'
import { Link } from 'react-router-dom'
import { Lock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function ProfileGate({ children }) {
  const { user } = useAuthStore()

  const hasEdu = !!user?.education
  const hasExp = !!user?.experience
  const hasSkills = !!(user?.skills && user?.skills.length > 0)
  const hasResume = !!user?.has_resume

  const isProfileReady = hasEdu && hasExp && hasSkills && hasResume

  if (isProfileReady) {
    return <>{children}</>
  }

  const checklist = [
    { label: 'Education details added', status: hasEdu, link: '/dashboard', linkText: 'Configure Education' },
    { label: 'Experience Level added', status: hasExp, link: '/dashboard', linkText: 'Configure Experience' },
    { label: 'Skills stack added', status: hasSkills, link: '/dashboard', linkText: 'Add Skills' },
    { label: 'Resume document uploaded', status: hasResume, link: '/modules/resume', linkText: 'Upload Resume' }
  ]

  return (
    <div className="flex-1 flex items-center justify-center p-6 md:p-12 min-h-[70vh]">
      <div className="glass p-8 md:p-10 rounded-3xl border max-w-2xl w-full flex flex-col items-center text-center space-y-6 shadow-xl relative overflow-hidden"
        style={{ borderColor: 'var(--theme-border)' }}>
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent" />
        
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-full text-red-400 animate-pulse">
          <Lock className="w-10 h-10" />
        </div>

        <div>
          <h2 className="text-2xl font-extrabold font-poppins mb-2" style={{ color: 'var(--theme-text-primary)' }}>
            Intelligence Module Locked
          </h2>
          <p className="text-sm leading-relaxed max-w-md mx-auto" style={{ color: 'var(--theme-text-secondary)' }}>
            To unlock dynamic AI-powered predictions, analysis, and roadmaps, you need to configure your core profile data and upload your resume.
          </p>
        </div>

        {/* Checklist */}
        <div className="w-full bg-slate-900/40 dark:bg-black/30 border border-white/5 rounded-2xl p-5 space-y-3.5 text-left">
          <span className="text-xs font-semibold uppercase tracking-wider block" style={{ color: 'var(--theme-text-muted)' }}>
            Setup Requirement Checklist
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {checklist.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl border"
                style={{ 
                  background: item.status ? 'rgba(16, 185, 129, 0.03)' : 'rgba(239, 68, 68, 0.02)',
                  borderColor: item.status ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.1)'
                }}>
                <div className="flex items-center space-x-2.5">
                  {item.status ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <span className="text-xs font-medium" style={{ color: item.status ? 'var(--theme-text-primary)' : 'var(--theme-text-secondary)' }}>
                    {item.label}
                  </span>
                </div>
                {!item.status && (
                  <Link to={item.link} className="text-[10px] font-bold text-brand-accent hover:text-brand-secondary flex items-center space-x-0.5 shrink-0 transition-colors">
                    <span>Fix</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Action */}
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center pt-2">
          <Link
            to="/dashboard"
            className="px-6 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-secondary text-white font-semibold text-sm transition-all shadow-md shadow-brand-primary/25 text-center shrink-0 cursor-pointer"
          >
            Go to Control Center
          </Link>
          <Link
            to="/modules/resume"
            className="px-6 py-2.5 rounded-xl border text-white font-semibold text-sm transition-all hover:bg-white/5 text-center shrink-0 cursor-pointer"
            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text-primary)' }}
          >
            Upload Resume
          </Link>
        </div>
      </div>
    </div>
  )
}
