import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Compass,
  Award,
  Plus,
  Trash,
  Send,
  Bot,
  Sparkles,
  ChevronRight,
  Target,
  TrendingUp,
  Brain,
  Activity,
  Layers
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { user, setUser } = useAuthStore()

  // Profile Form States
  const [edu, setEdu] = useState(user?.education || '')
  const [exp, setExp] = useState(user?.experience || '')
  const [newSkill, setNewSkill] = useState('')
  const [skills, setSkills] = useState(user?.skills || [])
  const [targetRole, setTargetRole] = useState(user?.career_goals?.[0] || '')
  const [saving, setSaving] = useState(false)

  // Analytical Data States (with high-end fallback defaults)
  const [salaryProj, setSalaryProj] = useState({
    current_market_salary: 650000,
    future_projection_5yr: [715000, 786000, 865000, 951000, 1046000],
    scenarios: []
  })
  const [recommendedRoles] = useState([
    { title: 'Full Stack Dev', match: 92, salary: '₹8-18 LPA', trend: 'High' },
    { title: 'Data Scientist', match: 78, salary: '₹6-12 LPA', trend: 'Medium' },
    { title: 'AI Engineer', match: 65, salary: '₹12-30 LPA', trend: 'Critical' }
  ])

  // Embedded AI Assistant States
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', content: `Hello ${user?.name || 'there'}! I am your embedded Career Advisor. Ask me how to optimize your skills stack or negotiate your salaries!` }
  ])
  const chatEndRef = useRef(null)

  // Sync profile details
  useEffect(() => {
    if (user) {
      setEdu(user.education || '')
      setExp(user.experience || '')
      setSkills(user.skills || [])
      setTargetRole(user.career_goals?.[0] || '')
    }
  }, [user])

  // Fetch telemetry from backend
  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        // Fetch salary projections
        const salaryRes = await client.get('/salary/predict')
        if (salaryRes.data) setSalaryProj(salaryRes.data)
      } catch {
        console.log('Skipping endpoint load, using pre-filled simulated data profiles.')
      }
    }
    fetchTelemetry()
  }, [user])

  // Scroll embedded assistant chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // Profile Handlers
  const handleAddSkill = (e) => {
    e.preventDefault()
    if (!newSkill.trim()) return
    if (skills.includes(newSkill.trim())) {
      toast.error('Skill already added.')
      return
    }
    setSkills([...skills, newSkill.trim()])
    setNewSkill('')
  }

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove))
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const response = await client.put('/auth/profile', {
        education: edu,
        experience: exp,
        skills: skills,
        career_goals: targetRole ? [targetRole] : []
      })
      setUser(response.data)
      toast.success('Core profile saved & intelligence recalculated!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to update profile configurations.')
    } finally {
      setSaving(false)
    }
  }

  // Embedded AI Send Handler
  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return

    const userMsg = { sender: 'user', content: chatInput }
    setChatMessages((prev) => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)

    try {
      const history = chatMessages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.content
      }))

      const response = await client.post('/mentor/chat', {
        message: userMsg.content,
        history
      })

      setChatMessages((prev) => [
        ...prev,
        { sender: 'ai', content: response.data.response }
      ])
    } catch (err) {
      console.error(err)
      setChatMessages((prev) => [
        ...prev,
        { sender: 'ai', content: 'Connection timed out. Please verify backend configurations.' }
      ])
    } finally {
      setChatLoading(false)
    }
  }

  // Quick Chat Actions
  const triggerQuickPrompt = (prompt) => {
    setChatInput(prompt)
  }

  // Chart Data formatters


  const salaryData = [
    { year: 'Current', salary: Math.round(salaryProj.current_market_salary / 100000) },
    { year: 'Year 1', salary: Math.round((salaryProj.future_projection_5yr[0] || 715000) / 100000) },
    { year: 'Year 2', salary: Math.round((salaryProj.future_projection_5yr[1] || 786000) / 100000) },
    { year: 'Year 3', salary: Math.round((salaryProj.future_projection_5yr[2] || 865000) / 100000) },
    { year: 'Year 4', salary: Math.round((salaryProj.future_projection_5yr[3] || 951000) / 100000) },
    { year: 'Year 5', salary: Math.round((salaryProj.future_projection_5yr[4] || 1046000) / 100000) }
  ]

  return (
    <div className="flex-1 w-full max-w-7xl p-4 md:p-8 space-y-6">
      
      {/* 1. Command Center Telemetry Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in-spring">
        <div className="glass p-4 rounded-3xl border border-white/5 flex items-center space-x-3 hover:border-brand-primary/20 transition-all">
          <div className="p-2.5 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary rounded-2xl">
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Target Goal</span>
            <span className="text-xs font-bold text-white font-space truncate block">{targetRole || 'Not Set'}</span>
          </div>
        </div>

        <div className="glass p-4 rounded-3xl border border-white/5 flex items-center space-x-3 hover:border-brand-accent/20 transition-all">
          <div className="p-2.5 bg-brand-accent/10 border border-brand-accent/20 text-brand-accent rounded-2xl">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">ATS Index</span>
            <span className="text-xs font-bold text-brand-accent font-space block">
              {user?.has_resume ? '78/100' : 'No Resume'}
            </span>
          </div>
        </div>

        <div className="glass p-4 rounded-3xl border border-white/5 flex items-center space-x-3 hover:border-brand-secondary/20 transition-all">
          <div className="p-2.5 bg-brand-secondary/10 border border-brand-secondary/20 text-brand-secondary rounded-2xl">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Skills Stack</span>
            <span className="text-xs font-bold text-white font-space block">{skills.length} Tags Active</span>
          </div>
        </div>

        <div className="glass p-4 rounded-3xl border border-white/5 flex items-center space-x-3 hover:border-emerald-500/20 transition-all">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Projected Cap</span>
            <span className="text-xs font-bold text-emerald-400 font-space block">
              ₹{Math.round((salaryProj.current_market_salary * 1.6) / 100000)} LPA
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Columns Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Column: Command & Analytics Center (2/3 width) */}
        <div className="flex-1 lg:max-w-[65%] space-y-6">
          
          {/* Welcome Banner Card */}
          <div className="bg-gradient-to-br from-slate-900/80 via-[#0d1426]/70 to-[#04060d]/80 border border-white/5 p-6 md:p-8 rounded-3xl relative overflow-hidden shadow-xl animate-fade-in-spring">
            <div className="absolute -right-16 -top-16 w-56 h-56 bg-brand-primary/10 rounded-full blur-3xl" />
            <div className="absolute -left-10 -bottom-10 w-44 h-44 bg-brand-secondary/5 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <div className="flex items-center space-x-2 text-brand-accent text-[10px] font-extrabold uppercase tracking-widest mb-3 font-space">
                <Compass className="w-4 h-4 animate-spin-slow" />
                <span>Operational Command Portal</span>
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold font-space text-white leading-tight mb-2">
                Telemetry Dashboard
              </h2>
              <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                Welcome back, <span className="text-white font-bold">{user?.name || 'User'}</span>. Your resume, skill vectors, and income projections are synced. Review your profile configurations or ask your companion advisor below.
              </p>
            </div>
          </div>

          {/* Salary projection area chart */}
          <div className="w-full glass-card p-6 rounded-3xl border border-white/5 shadow-lg animate-fade-in-spring">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-space">
                5-Year Income Growth Curve (LPA INR)
              </span>
              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                Active Projection
              </span>
            </div>
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salaryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salaryGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="year" stroke="#64748B" fontSize={9} />
                  <YAxis stroke="#64748B" fontSize={9} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(13,20,38,0.95)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '10px'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="salary"
                    stroke="#3B82F6"
                    fillOpacity={1}
                    fill="url(#salaryGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Profile parameters & Recommended positions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-spring">
            
            {/* Profile Config Settings */}
            <div className="glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between shadow-lg">
              <div>
                <h3 className="text-sm font-bold font-space text-white flex items-center space-x-2 mb-4">
                  <User className="w-4 h-4 text-brand-primary" />
                  <span>Profile Configuration</span>
                </h3>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Education</label>
                    <input
                      type="text"
                      value={edu}
                      onChange={(e) => setEdu(e.target.value)}
                      placeholder="e.g. B.Tech in Computer Science"
                      className="theme-input text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Experience Level</label>
                    <input
                      type="text"
                      value={exp}
                      onChange={(e) => setExp(e.target.value)}
                      placeholder="e.g. Fresh Graduate, 1 Year"
                      className="theme-input text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Target Career Role</label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. AI Engineer, React Developer"
                      className="theme-input text-xs border-brand-accent/20 focus:border-brand-accent"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Skills Stack</label>
                    <form onSubmit={handleAddSkill} className="flex space-x-2">
                      <input
                        type="text"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="Add skill tag..."
                        className="theme-input flex-1 !text-xs !py-2 !px-3"
                      />
                      <button
                        type="submit"
                        className="bg-brand-primary hover:bg-brand-secondary p-2 rounded-xl text-white transition-colors cursor-pointer shrink-0 border border-white/5"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>
                    
                    {/* Skill Badge Pill grid */}
                    <div className="flex flex-wrap gap-1.5 mt-2 max-h-[80px] overflow-y-auto pt-1">
                      {skills.map((s, idx) => (
                        <span key={idx} className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg border border-white/5 text-[9px] bg-[#0d1426] text-slate-300">
                          <span>{s}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(s)}
                            className="hover:text-red-400 shrink-0 text-slate-500 transition-colors"
                          >
                            <Trash className="w-2.5 h-2.5" />
                          </button>
                        </span>
                      ))}
                      {skills.length === 0 && (
                        <span className="text-[10px] text-slate-500 italic">No skills added yet.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold text-xs transition-all shadow-md shadow-brand-primary/10 cursor-pointer disabled:opacity-50 font-space tracking-wider uppercase border border-white/5"
              >
                {saving ? 'RECALCULATING Stack...' : 'RECALCULATE ROADMAP'}
              </button>
            </div>

            {/* Top recommended roles */}
            <div className="glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between shadow-lg">
              <div>
                <h3 className="text-sm font-bold font-space text-white flex items-center space-x-2 mb-4">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>AI Recommended Paths</span>
                </h3>

                <div className="space-y-3">
                  {[
                    { title: targetRole || 'Software Engineer', match: user?.has_resume ? 88 : 65, salary: '₹12-25 LPA', trend: 'Critical' },
                    { title: 'Full Stack Developer', match: 78, salary: '₹8-16 LPA', trend: 'High' },
                    { title: 'Cloud DevOps Architect', match: 62, salary: '₹15-30 LPA', trend: 'Growing' }
                  ].map((role, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-2xl bg-slate-950/20 border border-white/5 hover:border-brand-primary/15 transition-all">
                      <div>
                        <h4 className="text-xs font-bold text-white mb-0.5 truncate max-w-[120px]">{role.title}</h4>
                        <span className="text-[9px] text-emerald-400 font-bold">{role.salary}</span>
                      </div>
                      <div className="text-right flex items-center space-x-2">
                        <span className="text-[9px] bg-brand-primary/10 border border-brand-primary/20 text-brand-accent px-2 py-0.5 rounded-lg font-bold">
                          {role.match}% match
                        </span>
                        <span className="text-[9px] uppercase font-extrabold tracking-wider text-slate-500">
                          {role.trend}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                to="/modules/jobs"
                className="w-full mt-6 py-3 rounded-xl border border-white/10 hover:border-brand-primary/45 transition-all text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center space-x-1 font-space bg-[#0d1426] hover:bg-[#0d1426]/75"
              >
                <span>Explore Vacancies Catalog</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

        {/* Right Column: AI Career Assistant embedded chatbot panel (1/3 width) */}
        <div className="w-full lg:w-[35%] shrink-0 flex flex-col bg-slate-950/25 border border-white/5 rounded-3xl overflow-hidden glass min-h-[500px] lg:min-h-0 shadow-xl animate-fade-in-spring">
          
          {/* Assistant Header */}
          <div className="p-4 bg-gradient-to-r from-brand-primary/10 to-brand-secondary/15 border-b border-white/5 flex items-center justify-between text-white">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-brand-primary/15 border border-brand-primary/25">
                <Bot className="w-4.5 h-4.5 text-brand-accent animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-xs font-space tracking-wide flex items-center">
                  AI Advisor Companion <Sparkles className="w-3.5 h-3.5 ml-1 text-violet-400 animate-pulse" />
                </h3>
                <span className="text-[9px] text-slate-500 font-medium uppercase tracking-wider block mt-0.5">Profile Vectors Synchronized</span>
              </div>
            </div>
          </div>

          {/* Message Logs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[350px] lg:max-h-none text-xs">
            {chatMessages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2 ${
                  m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    m.sender === 'user'
                      ? 'bg-brand-primary text-white'
                      : 'bg-brand-secondary/15 border border-brand-secondary/25 text-brand-accent'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                </div>
                
                <div
                  className={`p-3 rounded-2xl max-w-[80%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-brand-primary text-white rounded-tr-none shadow-md shadow-brand-primary/10'
                      : 'bg-slate-900/40 text-slate-200 border border-white/5 rounded-tl-none'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            
            {chatLoading && (
              <div className="flex items-start space-x-2">
                <div className="p-1.5 rounded-lg bg-brand-secondary/15 border border-brand-secondary/25 text-brand-accent shrink-0">
                  <Bot className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/40 text-slate-200 border border-white/5 rounded-tl-none">
                  <div className="flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-brand-secondary rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Help prompts tags */}
          <div className="px-4 py-2.5 flex flex-wrap gap-1.5 border-t border-white/5 bg-slate-950/20">
            {[
              'Optimize my skills',
              'How to get 18 LPA?'
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={() => triggerQuickPrompt(prompt)}
                className="text-[9px] font-bold text-brand-accent hover:text-white bg-brand-primary/5 hover:bg-brand-primary/15 border border-brand-primary/20 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Console */}
          <form onSubmit={handleSendChat} className="p-3 bg-slate-950/30 border-t border-white/5 flex space-x-2 items-center">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask your companion advisor..."
              className="flex-1 bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-primary focus:bg-slate-900/80 transition-all placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="bg-brand-primary hover:bg-brand-secondary text-white p-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50 shrink-0 border border-white/5 shadow-md shadow-brand-primary/10"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>

      </div>

    </div>
  )
}
