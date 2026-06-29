import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Target, ArrowRight, BookOpen, CheckCircle, HelpCircle } from 'lucide-react'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function SkillGapAnalyzer() {
  const { user } = useAuthStore()
  const [role, setRole] = useState('')
  const [customRole, setCustomRole] = useState('')
  const [isCustom, setIsCustom] = useState(false)
  const [loading, setLoading] = useState(false)
  const [gapData, setGapData] = useState(null)
  const navigate = useNavigate()

  const roles = [
    'Software Engineer',
    'Data Scientist',
    'AI Engineer',
    'Product Manager',
    'Cloud Engineer',
    'DevOps Engineer',
    'Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'Cybersecurity Specialist',
    'Data Analyst',
    'Machine Learning Engineer',
    'Systems Architect',
    'QA Automation Engineer',
    'Mobile App Developer',
    'UI/UX Designer'
  ]

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!role) {
      toast.error('Please select a target job role.')
      return
    }

    setLoading(true)
    try {
      const response = await client.get(`/skills/gap`, {
        params: { role }
      })
      setGapData(response.data)
      toast.success('Skill gap analysis computed successfully!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to compute skill gap.')
    } finally {
      setLoading(false)
    }
  }

  // Derive acquired skills by checking what user already has that isn't missing
  const userSkills = user?.skills || []
  const missingSkills = gapData?.missing_skills || []
  const acquiredSkills = userSkills.filter(s => !missingSkills.some(m => m.toLowerCase() === s.toLowerCase()))

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-brand-secondary/15 rounded-2xl border border-brand-secondary/35 text-brand-secondary">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-space text-white">Skill Gap Analyzer</h2>
            <p className="text-slate-400 text-xs font-medium">Compare your current skill profile against real-world market job requirements.</p>
          </div>
        </div>

        {/* Target role selector form */}
        <form onSubmit={handleAnalyze} className="glass p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row gap-4 items-end bg-[#0B1020]/25 w-full">
          <div className="flex-1 flex flex-col md:flex-row gap-4 w-full">
            <div className="flex-1 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Target Dream Job Role</label>
              <select
                value={isCustom ? 'custom' : role}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setIsCustom(true)
                    setRole(customRole)
                  } else {
                    setIsCustom(false)
                    setRole(e.target.value)
                  }
                }}
                className="w-full bg-[#0d1426] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-brand-primary"
              >
                <option value="" disabled>-- Select target career track --</option>
                {roles.map((r, i) => (
                  <option key={i} value={r}>{r}</option>
                ))}
                <option value="custom">Other (Specify Custom Role...)</option>
              </select>
            </div>

            {isCustom && (
              <div className="flex-1 space-y-1.5 animate-fade-in">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Specify Custom Role</label>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => {
                    setCustomRole(e.target.value)
                    setRole(e.target.value)
                  }}
                  placeholder="e.g. SRE Engineer, Blockchain Dev"
                  className="theme-input text-xs w-full"
                />
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto bg-brand-primary hover:bg-brand-secondary text-white font-bold px-8 py-3 rounded-xl transition-all cursor-pointer shadow-lg disabled:opacity-50 text-xs font-space tracking-wide shrink-0"
          >
            {loading ? 'COMPUTING MATRICES...' : 'ANALYZE MATCH INDEX'}
          </button>
        </form>

        {/* Analysis reports */}
        {gapData && !loading && (
          <div className="space-y-6 animate-fade-in-spring">
            
            {/* Split Panel: Compatibility circle + side-by-side lists */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              
              {/* Compatibility Circular Chart */}
              <div className="md:col-span-4 glass p-6 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 font-space">
                  Compatibility Rating
                </span>
                
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <div className="absolute inset-4 rounded-full bg-brand-secondary/5 blur-md" />
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="rgba(255,255,255,0.03)"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke={gapData.match_percentage >= 70 ? "#10B981" : "#8B5CF6"}
                      strokeWidth="2.8"
                      strokeDasharray={`${gapData.match_percentage}, 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute">
                    <span className="text-3xl font-extrabold text-white font-space">{gapData.match_percentage}%</span>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider mt-0.5">match ratio</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 mt-6 leading-relaxed">
                  Calculated by checking target keywords matches across active market postings.
                </p>
              </div>

              {/* Side-by-side Competencies vs Missing Split Cards */}
              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                
                {/* Acquired Competencies (Glowing Green) */}
                <div className="glass p-6 rounded-3xl border border-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.02)] flex flex-col space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Acquired Competencies</span>
                  </h3>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {acquiredSkills.map((skill, idx) => (
                      <span key={idx} className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold px-3 py-1 rounded-xl shadow-[0_0_10px_rgba(16,185,129,0.05)]">
                        {skill}
                      </span>
                    ))}
                    {acquiredSkills.length === 0 && (
                      <span className="text-[10px] text-slate-500 italic">No matching skills identified.</span>
                    )}
                  </div>
                  
                  <p className="text-[10px] text-slate-400 leading-relaxed pt-2 border-t border-white/5">
                    These skills align perfectly with the target profile metrics and establish your core suitability.
                  </p>
                </div>

                {/* Missing Skills (Glowing Red) */}
                <div className="glass p-6 rounded-3xl border border-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.02)] flex flex-col space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center space-x-1.5">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Critical Gaps (Missing)</span>
                  </h3>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.map((skill, idx) => (
                      <span key={idx} className="bg-red-500/10 border border-red-500/25 text-red-400 text-[10px] font-bold px-3 py-1 rounded-xl shadow-[0_0_10px_rgba(239,68,68,0.05)] animate-pulse">
                        {skill}
                      </span>
                    ))}
                    {missingSkills.length === 0 && (
                      <span className="text-[10px] text-emerald-400 font-bold">Perfect alignment! No missing skills.</span>
                    )}
                  </div>
                  
                  <p className="text-[10px] text-slate-400 leading-relaxed pt-2 border-t border-white/5">
                    Acquiring these key capabilities will directly boost your match ratio and unlock placements.
                  </p>
                </div>

              </div>
            </div>

            {/* Required Priority Upgrades Hierarchy list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Hierarchy */}
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                  <Target className="w-4 h-4 text-brand-accent" />
                  <span>Required Upgrades Hierarchy</span>
                </h3>
                
                <div className="space-y-2">
                  {gapData.priority_skills.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3.5 bg-white/[0.01] rounded-2xl border border-white/5 hover:border-brand-primary/10 transition-colors">
                      <span className="text-white text-xs font-bold">{p.skill}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase tracking-wide border ${
                          p.priority === 1 ? 'bg-red-500/15 border-red-500/20 text-red-400' : 'bg-amber-500/15 border-amber-500/20 text-amber-400'
                        }`}>
                          Priority {p.priority}
                        </span>
                        <span className="text-slate-500 text-[9px] font-extrabold uppercase tracking-widest">{p.market_demand} Demand</span>
                      </div>
                    </div>
                  ))}
                  {gapData.priority_skills.length === 0 && (
                    <span className="text-xs text-slate-500 italic block">No priority gaps computed.</span>
                  )}
                </div>
              </div>

              {/* Recommendations */}
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-brand-primary" />
                  <span>Targeted Learning Content</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {gapData.learning_recommendations.map((rec, idx) => (
                    <a
                      key={idx}
                      href={rec.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3.5 bg-[#0d1426]/30 hover:bg-[#0d1426]/60 rounded-2xl border border-white/5 hover:border-brand-primary/20 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[9px] uppercase font-bold text-brand-accent tracking-widest">{rec.type}</span>
                        <h4 className="text-white font-extrabold text-[11px] mt-1 mb-3 leading-snug">{rec.title}</h4>
                      </div>
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{rec.provider}</span>
                    </a>
                  ))}
                  {gapData.learning_recommendations.length === 0 && (
                    <span className="text-xs text-slate-500 italic">No recommendations available.</span>
                  )}
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-6">
              <button
                onClick={() => navigate('/modules/careers')}
                className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold text-xs transition-all shadow-md shadow-brand-primary/10 cursor-pointer flex items-center space-x-2 font-space tracking-wide"
              >
                <span>Proceed to Career Path Predictor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}
      </div>
    </ProfileGate>
  )
}
