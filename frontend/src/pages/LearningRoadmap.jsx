import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Map, Calendar, Loader, Sparkles, Terminal, CheckCircle2, ChevronRight } from 'lucide-react'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function LearningRoadmap() {
  const [role, setRole] = useState('')
  const [duration, setDuration] = useState(6)
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState(null)
  
  // Track selected month focus (1-based index)
  const [selectedMonth, setSelectedMonth] = useState(1)
  
  const location = useLocation()
  const navigate = useNavigate()

  const handleGenerate = async (e) => {
    if (e) e.preventDefault()
    if (!role.trim()) {
      toast.error('Please enter a target role.')
      return
    }

    setLoading(true)
    try {
      const response = await client.get(`/roadmaps/generate`, {
        params: { role, duration }
      })
      setRoadmap(response.data)
      setSelectedMonth(1) // reset month focus
      toast.success('Custom roadmap generated successfully!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate roadmap.')
    } finally {
      setLoading(false)
    }
  }

  // Parse target role parameter from 3D Galaxy navigation clicks
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const roleParam = params.get('role')
    if (roleParam) {
      const decodedRole = decodeURIComponent(roleParam)
      setRole(decodedRole)
      
      const triggerAutoGenerate = async () => {
        setLoading(true)
        try {
          const response = await client.get(`/roadmaps/generate`, {
            params: { role: decodedRole, duration }
          })
          setRoadmap(response.data)
          setSelectedMonth(1)
          toast.success(`Custom roadmap for ${decodedRole} generated successfully!`)
        } catch (err) {
          console.error(err)
          toast.error('Failed to automatically generate roadmap.')
        } finally {
          setLoading(false)
        }
      }
      triggerAutoGenerate()
    }
  }, [location])

  // Helper to filter weekly goals by selected month
  const getFilteredWeeks = () => {
    if (!roadmap) return []
    const startWeek = (selectedMonth - 1) * 4 + 1
    const endWeek = selectedMonth * 4
    return roadmap.weekly_goals.filter(g => g.week >= startWeek && g.week <= endWeek)
  }

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/35 text-emerald-400 rounded-2xl">
            <Map className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-space text-white">Learning Roadmap Generator</h2>
            <p className="text-slate-400 text-xs font-medium">Design customized, weekly learning structures targeting high-demand skills.</p>
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleGenerate} className="glass p-6 rounded-3xl border border-white/5 space-y-4 bg-[#0B1020]/25">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Target Career Path</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. AI Engineer, NextJS Developer"
                className="theme-input text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Duration Plan</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-[#0d1426] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-brand-primary"
              >
                <option value={3}>3 Months (Accelerated)</option>
                <option value={6}>6 Months (Standard)</option>
                <option value={12}>12 Months (Deep-Dive)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 rounded-xl transition-all cursor-pointer shadow-lg disabled:opacity-50 text-xs font-space tracking-wide"
          >
            {loading ? 'CONSTRUCTING ACADEMIC SYLLABUS...' : 'GENERATE CUSTOM ROADMAP'}
          </button>
        </form>

        {loading && (
          <div className="glass p-16 rounded-3xl border border-white/5 flex flex-col items-center space-y-4 justify-center">
            <Loader className="w-8 h-8 text-brand-primary animate-spin" />
            <p className="text-slate-400 text-xs font-bold tracking-wide">ORGANIZING SYLLABUS AND CURATING COURSE LISTINGS...</p>
          </div>
        )}

        {roadmap && !loading && (
          <div className="space-y-8 animate-fade-in-spring">
            
            {/* Interactive Month Milestones Timeline Path */}
            <div className="glass p-6 rounded-3xl border border-white/5 space-y-6 bg-black/10">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-space text-center">
                Milestone Timeline Stepper (Select Month Node)
              </span>

              <div className="relative flex items-center justify-between max-w-3xl mx-auto py-4">
                {/* SVG connection path vector line */}
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/5 -translate-y-1/2 z-0" />
                <div 
                  className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-brand-primary to-brand-accent -translate-y-1/2 z-0 transition-all duration-500" 
                  style={{ width: `${((selectedMonth - 1) / (duration - 1)) * 100}%` }}
                />

                {Array.from({ length: duration }).map((_, idx) => {
                  const mNum = idx + 1
                  const isActive = selectedMonth === mNum
                  const isCompleted = selectedMonth > mNum

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedMonth(mNum)}
                      className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all cursor-pointer shadow-md ${
                        isActive 
                          ? 'bg-brand-primary text-white border-2 border-brand-accent scale-110 shadow-[0_0_15px_rgba(59,130,246,0.4)]'
                          : isCompleted
                          ? 'bg-brand-secondary text-white border border-brand-secondary/45'
                          : 'bg-[#0d1426] text-slate-500 border border-white/5 hover:border-brand-primary/45'
                      }`}
                    >
                      M{mNum}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Split view: Left Milestone Summary, Right Month specific weeks list */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
              
              {/* Left Column: Milestone details */}
              <div className="md:col-span-5 space-y-6 flex flex-col justify-between">
                
                {/* Month Milestone Summary */}
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-4 flex-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-accent flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-brand-accent animate-pulse animate-float" />
                    <span>Month {selectedMonth} Focus</span>
                  </h3>
                  
                  <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl">
                    <p className="text-white text-xs leading-relaxed font-semibold">
                      {roadmap.milestones[selectedMonth - 1] || `Focusing on deep integration and core capabilities for Month ${selectedMonth}.`}
                    </p>
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    This milestone marks a critical transition in your target roadmap velocity. Try parsing matching topics in our AI mentor coach.
                  </p>
                </div>

                {/* Target Capstone project */}
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">Target Capstone Goal</h3>
                  {roadmap.recommended_projects.map((p, idx) => (
                    <div key={idx} className="space-y-2">
                      <h4 className="text-white font-bold text-xs">{p.title}</h4>
                      <p className="text-slate-400 text-[10px] leading-relaxed">{p.description}</p>
                      <span className="inline-block text-[9px] bg-brand-primary/10 border border-brand-primary/20 text-brand-accent px-2 py-0.5 rounded font-extrabold tracking-wide uppercase">
                        {p.difficulty} Difficulty
                      </span>
                    </div>
                  ))}
                </div>

              </div>

              {/* Right Column: Month Specific Weekly Syllabus */}
              <div className="md:col-span-7 space-y-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Month {selectedMonth} Syllabus Tracker (Weeks {(selectedMonth - 1) * 4 + 1} - {selectedMonth * 4})
                </span>

                <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
                  {getFilteredWeeks().map((g, idx) => (
                    <div key={idx} className="glass p-5 rounded-2xl border border-white/5 hover:border-brand-primary/15 transition-all space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-white font-bold text-xs">Week {g.week} Goals</h4>
                        <span className="text-slate-500 text-[9px] uppercase font-bold tracking-widest flex items-center">
                          <Calendar className="w-3.5 h-3.5 mr-1" /> Active Step
                        </span>
                      </div>
                      
                      <p className="text-slate-200 text-xs leading-relaxed font-semibold">{g.topic}</p>
                      
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {g.resources.map((res, ri) => (
                          <span key={ri} className="bg-[#0d1426] border border-white/5 text-[9px] text-slate-400 px-2.5 py-1 rounded-lg">
                            {res}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-6">
              <button
                onClick={() => navigate('/modules/jobs')}
                className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold text-xs transition-all shadow-md shadow-brand-primary/10 cursor-pointer flex items-center space-x-2 font-space tracking-wide"
              >
                <span>Proceed to Job Recommendations</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}
      </div>
    </ProfileGate>
  )
}
