import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, TrendingUp, Sparkles, BarChart, Loader, ShieldAlert, Cpu, Network, Layers, ShieldCheck, ArrowRight } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function IndustryTrends() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const fetchTrends = async () => {
    setLoading(true)
    try {
      const response = await client.get('/trends/report')
      setData(response.data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load industry trends.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTrends()
  }, [])

  // Icon mapping for top skills
  const getSkillIcon = (name) => {
    const n = name.toLowerCase()
    if (n.includes('agent') || n.includes('mcp')) return Cpu
    if (n.includes('cloud') || n.includes('kube')) return Layers
    if (n.includes('vector') || n.includes('rag')) return Network
    return TrendingUp
  }

  // Format Recharts data for hiring volume
  const hiringData = data?.hiring_trends || [
    { month: 'Jan', job_postings: 4500 },
    { month: 'Feb', job_postings: 5100 },
    { month: 'Mar', job_postings: 6200 },
    { month: 'Apr', job_postings: 7800 },
    { month: 'May', job_postings: 8500 },
    { month: 'Jun', job_postings: 9200 }
  ]

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/35 text-yellow-400 rounded-2xl animate-pulse">
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-space text-white">Industry Trend Analyzer</h2>
            <p className="text-slate-400 text-xs font-medium">Real-time indicators tracking emerging technologies and skill index growth curves.</p>
          </div>
        </div>

        {loading ? (
          <div className="glass p-16 rounded-3xl border border-white/5 flex flex-col items-center space-y-4 justify-center">
            <Loader className="w-8 h-8 text-brand-accent animate-spin" />
            <p className="text-slate-400 text-xs font-bold tracking-wide font-space">SCANNING DEV CHANNELS & MAPPING GROWTH VECTORS...</p>
          </div>
        ) : (
          data && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-spring">
              
              {/* Left Column: Skill Growth Heat Map Cards */}
              <div className="lg:col-span-1 space-y-6">
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-4 bg-black/10">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-1.5 font-space">
                    <Sparkles className="w-4 h-4 text-brand-accent animate-pulse" />
                    <span>Emerging Technologies</span>
                  </h3>
                  
                  <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
                    {data.emerging_technologies.map((tech, idx) => (
                      <div 
                        key={idx} 
                        className="p-4 bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 hover:border-brand-primary/15 transition-all rounded-2xl space-y-2 relative"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-white font-bold text-xs">{tech.name}</span>
                          <span className="text-[9px] text-brand-accent bg-brand-primary/10 border border-brand-primary/25 px-2 py-0.5 rounded-md font-extrabold font-space">
                            Score {tech.importance_score}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[10px] leading-relaxed font-medium">{tech.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: YoY Demand Charts and Hiring Volumes */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Hiring Volume Area Curve */}
                <div className="glass-card p-6 rounded-3xl border border-white/5 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2 font-space">
                    <BarChart className="w-4 h-4 text-brand-primary" />
                    <span>Hiring Postings Growth Index</span>
                  </h3>

                  <div className="h-[200px] w-full mt-4 text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={hiringData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="trendsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis stroke="#94A3B8" fontSize={9} dataKey="month" />
                        <YAxis stroke="#94A3B8" fontSize={9} />
                        <Tooltip
                          contentStyle={{
                            background: 'rgba(13,20,38,0.85)',
                            border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: '12px',
                            color: '#fff'
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="job_postings"
                          stroke="#06B6D4"
                          fillOpacity={1}
                          fill="url(#trendsGrad)"
                          strokeWidth={2.5}
                          name="Hiring Index"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Hot Skill Tags Matrix (Top Skills in 2026) */}
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-4 bg-black/10">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-space">
                    Top Skills Matrix in 2026
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.top_in_demand_skills.map((s, idx) => {
                      const IconComponent = getSkillIcon(s.skill_name)
                      return (
                        <div key={idx} className="p-4 bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 hover:border-brand-accent/25 transition-all rounded-2xl flex items-start space-x-3.5">
                          <div className="p-2.5 rounded-xl bg-brand-accent/10 border border-brand-accent/20 text-brand-accent shrink-0">
                            <IconComponent className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-white truncate font-space">{s.skill_name}</h4>
                            <span className="text-emerald-400 text-[10px] font-extrabold">+{s.growth_yoy}% YoY Growth</span>
                            <span className="text-slate-500 text-[9px] block uppercase font-bold tracking-wider mt-1.5 truncate">
                              Employers: {s.top_employers.slice(0, 2).join(', ')}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

              </div>

            </div>
          )
        )}

        {/* Next step redirection card */}
        {data && !loading && (
          <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row justify-between items-center bg-gradient-to-r from-brand-primary/5 to-brand-accent/5 gap-4 mt-8 animate-fade-in-spring">
            <div>
              <h4 className="text-white font-bold text-sm">Next Step: Run Career Simulation Tracks</h4>
              <p className="text-slate-400 text-xs mt-1">Simulate multiple career paths (Generative AI/Agents vs Cloud/DevOps) to compare future growth curves, promotion percentages, and opportunities.</p>
            </div>
            <button
              onClick={() => navigate('/modules/simulator')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent hover:from-brand-accent hover:to-brand-primary text-white font-bold text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center space-x-1.5 cursor-pointer shrink-0 font-space tracking-wide shadow-lg shadow-brand-primary/15"
            >
              <span>Run Career Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </ProfileGate>
  )
}
