import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, Heart, Filter, Loader, Sparkles, MapPin, Coins, ArrowUpRight, ArrowRight } from 'lucide-react'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function JobRecommendations() {
  const [jobs, setJobs] = useState([])
  const [workMode, setWorkMode] = useState('All')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const response = await client.get('/jobs/recommend', {
        params: { work_mode: workMode }
      })
      setJobs(response.data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load job recommendations.')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (id) => {
    try {
      const response = await client.post(`/jobs/save/${id}`)
      toast.success(response.data.saved ? 'Job added to bookmarks!' : 'Job removed from bookmarks.')
      fetchJobs() // refresh active states
    } catch (err) {
      console.error(err)
      toast.error('Failed to change bookmark state.')
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [workMode])

  // Click redirect handler (for same-tab relocation)
  const handleApplyRedirect = (url, title, company) => {
    if (!url || url.includes('example.com') || url.includes('mock')) {
      const searchTerms = `${title} ${company}`;
      const realUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(searchTerms)}`;
      window.open(realUrl, '_blank');
    } else {
      window.open(url, '_blank');
    }
  }

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-brand-primary/15 rounded-2xl border border-brand-primary/35 text-brand-primary">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold font-space text-white">Job Recommendation Engine</h2>
              <p className="text-slate-400 text-xs font-medium">Personalized match score index across modern developer hiring channels.</p>
            </div>
          </div>

          {/* Mode Filters Selector */}
          <div className="flex items-center space-x-2 bg-[#0d1426] border border-white/10 rounded-xl px-3 py-2 shrink-0 self-start md:self-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="All">All Modes</option>
              <option value="Remote">Remote Only</option>
              <option value="Hybrid">Hybrid Only</option>
              <option value="Onsite">Onsite Only</option>
            </select>
          </div>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="glass p-16 rounded-3xl border border-white/5 flex flex-col items-center space-y-4 justify-center">
            <Loader className="w-8 h-8 text-brand-accent animate-spin" />
            <p className="text-slate-400 text-xs font-bold tracking-wide">SCANNING GLOBAL VACANCIES INDEX...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job, idx) => (
              <div 
                key={job.id} 
                className="glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between space-y-6 animate-fade-in-spring"
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                {/* Meta details */}
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="inline-block text-[9px] bg-brand-primary/10 border border-brand-primary/30 text-brand-accent px-2.5 py-0.5 rounded-lg font-bold uppercase tracking-wider">
                      {job.work_mode}
                    </span>
                    <button
                      onClick={() => handleSave(job.id)}
                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                        job.saved
                          ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.1)]'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                      title={job.saved ? "Remove bookmark" : "Bookmark job"}
                    >
                      <Heart className="w-4 h-4 fill-current" style={{ fillOpacity: job.saved ? 1 : 0 }} />
                    </button>
                  </div>

                  <h3 className="text-white font-bold text-base font-space leading-tight">{job.title}</h3>
                  <div className="text-brand-secondary font-bold text-xs mt-0.5 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 text-brand-accent mr-1" />
                    {job.company}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-bold uppercase mt-3">
                    <span className="flex items-center"><MapPin className="w-3 h-3 mr-1" /> {job.location}</span>
                    <span className="flex items-center text-emerald-400"><Coins className="w-3 h-3 mr-1" /> {job.salary_range}</span>
                  </div>
                </div>

                {/* Match percentage meter */}
                <div className="space-y-2.5 border-t border-white/5 pt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Match compatibility index:</span>
                    <strong className="text-brand-accent font-space text-sm">{job.match_percentage}%</strong>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-brand-primary to-brand-accent h-full rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(6,182,212,0.4)]" 
                      style={{ width: `${job.match_percentage}%` }} 
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">{job.explanation}</p>
                </div>

                {/* Skills tags and Redirect apply */}
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <div className="flex flex-wrap gap-1 max-w-[65%]">
                    {job.required_skills.slice(0, 3).map((s, sIdx) => (
                      <span key={sIdx} className="bg-[#0d1426] border border-white/5 text-[9px] font-bold text-slate-400 px-2 py-0.5 rounded-lg">
                        {s}
                      </span>
                    ))}
                    {job.required_skills.length > 3 && (
                      <span className="text-[9px] text-slate-500 font-bold">+{job.required_skills.length - 3}</span>
                    )}
                  </div>

                  <div className="flex flex-col space-y-1.5 items-end shrink-0">
                    <button
                      onClick={() => handleApplyRedirect(job.apply_url, job.title, job.company)}
                      className="px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-secondary text-white font-bold text-xs transition-all hover:scale-[1.03] active:scale-[0.98] shadow-lg shadow-brand-primary/10 flex items-center justify-center space-x-1.5 cursor-pointer font-space tracking-wide border border-white/5"
                    >
                      <span>Apply Now</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center space-x-1 text-[9px] text-slate-500 justify-end">
                      <span>Search:</span>
                      <a
                        href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(job.title + ' ' + job.company)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-accent hover:underline font-semibold"
                      >
                        LinkedIn
                      </a>
                      <span>•</span>
                      <a
                        href={`https://www.naukri.com/jobs-in-india?k=${encodeURIComponent(job.title + ' ' + job.company)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-accent hover:underline font-semibold"
                      >
                        Naukri
                      </a>
                      <span>•</span>
                      <a
                        href={`https://www.indeed.com/jobs?q=${encodeURIComponent(job.title + ' ' + job.company)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-accent hover:underline font-semibold"
                      >
                        Indeed
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {jobs.length === 0 && (
              <div className="col-span-2 glass p-16 rounded-3xl border border-white/5 text-center text-slate-500 italic text-xs font-semibold">
                No matching recommendations found for this filter combination.
              </div>
            )}
          </div>
        )}

        {/* Next step redirection card */}
        <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row justify-between items-center bg-gradient-to-r from-brand-primary/5 to-brand-accent/5 gap-4 mt-8 animate-fade-in-spring">
          <div>
            <h4 className="text-white font-bold text-sm">Next Step: Predict Your Salary Valuation</h4>
            <p className="text-slate-400 text-xs mt-1">Simulate compensation growth curves, what-if upskilling pay multipliers, and future value velocity.</p>
          </div>
          <button
            onClick={() => navigate('/modules/salary')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent hover:from-brand-accent hover:to-brand-primary text-white font-bold text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center space-x-1.5 cursor-pointer shrink-0 font-space tracking-wide shadow-lg shadow-brand-primary/15"
          >
            <span>Predict Your Salary</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ProfileGate>
  )
}
