import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Plus, Trash, ArrowRight, Loader, Compass, Award } from 'lucide-react'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function ProfileSetup() {
  const { user, setUser } = useAuthStore()
  const navigate = useNavigate()

  const [edu, setEdu] = useState('')
  const [exp, setExp] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [skills, setSkills] = useState([])
  const [goals, setGoals] = useState([])
  const [newGoal, setNewGoal] = useState('')
  const [saving, setSaving] = useState(false)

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

  const handleAddGoal = (e) => {
    e.preventDefault()
    if (!newGoal.trim()) return
    if (goals.includes(newGoal.trim())) {
      toast.error('Goal already added.')
      return
    }
    setGoals([...goals, newGoal.trim()])
    setNewGoal('')
  }

  const handleRemoveGoal = (goalToRemove) => {
    setGoals(goals.filter((g) => g !== goalToRemove))
  }

  const handleSaveProfile = async () => {
    if (!edu.trim() || !exp.trim() || skills.length === 0) {
      toast.error('Please fill in all core parameters: Education, Experience, and at least one Skill.')
      return
    }

    setSaving(true)
    try {
      const response = await client.put('/auth/profile', {
        education: edu,
        experience: exp,
        skills: skills,
        career_goals: goals
      })
      setUser(response.data)
      toast.success('Profile initialized successfully!')
      
      // Navigate to the Resume intelligence next
      navigate('/modules/resume')
    } catch (err) {
      console.error(err)
      toast.error('Failed to save profile configuration.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 max-w-2xl w-full mx-auto my-10 animate-fade-in">
      <div className="flex items-center space-x-3 mb-2 justify-center">
        <Compass className="w-8 h-8 text-brand-primary animate-spin-slow" />
        <div>
          <h2 className="text-2xl font-extrabold font-poppins text-white text-center">Setup Career Profile</h2>
          <p className="text-slate-400 text-xs font-medium text-center">Initialize your key career data parameters to configure the intelligence engines.</p>
        </div>
      </div>

      <div className="glass-card p-8 rounded-3xl border border-white/5 space-y-6 bg-[#0B1020]/45 shadow-2xl">
        <h3 className="text-sm font-bold font-space text-white flex items-center space-x-2 pb-4 border-b border-white/5">
          <User className="w-4.5 h-4.5 text-brand-accent animate-pulse" />
          <span>Core Parameters Setup</span>
        </h3>

        <div className="space-y-5">
          {/* Education */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Education Detail</label>
            <input
              type="text"
              value={edu}
              onChange={(e) => setEdu(e.target.value)}
              placeholder="e.g. B.Tech in Computer Science, Stanford University"
              className="theme-input text-xs w-full"
            />
          </div>

          {/* Experience level */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Experience Level</label>
            <select
              value={exp}
              onChange={(e) => setExp(e.target.value)}
              className="w-full bg-[#0d1426] border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-brand-primary"
            >
              <option value="" disabled>-- Select Experience --</option>
              <option value="Fresher (0 years)">Fresher (0 years)</option>
              <option value="Entry Level (0-2 years)">Entry Level (0-2 years)</option>
              <option value="Mid Level (3-5 years)">Mid Level (3-5 years)</option>
              <option value="Senior Level (5+ years)">Senior Level (5+ years)</option>
            </select>
          </div>

          {/* Skills stack */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Skills Stack</label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g. React, Python, AWS"
                className="theme-input flex-1 !text-xs !py-2 !px-3"
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill(e)}
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="bg-brand-primary hover:bg-brand-secondary px-3.5 rounded-xl text-white transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2 max-h-[120px] overflow-y-auto pt-1">
              {skills.map((s, idx) => (
                <span key={idx} className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl border border-brand-primary/20 text-[10px] bg-brand-primary/10 text-brand-accent">
                  <span>{s}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(s)}
                    className="hover:text-red-400 text-slate-400 font-bold"
                  >
                    <Trash className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <span className="text-[10px] text-slate-500 italic">No skills added yet (Required).</span>
              )}
            </div>
          </div>

          {/* Career goals */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Target Career Goals (Optional)</label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="e.g. AI Engineer, Engineering Manager"
                className="theme-input flex-1 !text-xs !py-2 !px-3"
                onKeyDown={(e) => e.key === 'Enter' && handleAddGoal(e)}
              />
              <button
                type="button"
                onClick={handleAddGoal}
                className="bg-brand-primary hover:bg-brand-secondary px-3.5 rounded-xl text-white transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2 max-h-[120px] overflow-y-auto pt-1">
              {goals.map((g, idx) => (
                <span key={idx} className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl border border-white/5 text-[10px] bg-white/[0.02] text-slate-300">
                  <span>{g}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveGoal(g)}
                    className="hover:text-red-400 text-slate-500"
                  >
                    <Trash className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="w-full mt-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold text-xs transition-all shadow-md shadow-brand-primary/10 cursor-pointer disabled:opacity-50 font-space tracking-wide flex items-center justify-center space-x-2"
        >
          {saving ? (
            <Loader className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>Save &amp; Continue to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
