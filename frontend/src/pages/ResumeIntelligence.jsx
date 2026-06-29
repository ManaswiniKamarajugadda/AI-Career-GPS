import React, { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { FileText, Upload, AlertCircle, ArrowUpRight, Loader } from 'lucide-react'
import client from '../api/client'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

export default function ResumeIntelligence() {
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const setUser = useAuthStore((state) => state.setUser)
  const navigate = useNavigate()

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return
    const file = acceptedFiles[0]

    const formData = new FormData()
    formData.append('file', file)

    setLoading(true)
    try {
      const response = await client.post('/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setAnalysis(response.data)
      toast.success('Resume analyzed successfully!')
      
      // Refresh user profile details
      const meResponse = await client.get('/auth/me')
      setUser(meResponse.data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to parse or analyze resume.')
    } finally {
      setLoading(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  })

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
      <div className="flex items-center space-x-3 mb-2">
        <FileText className="w-8 h-8 text-brand-primary" />
        <div>
          <h2 className="text-2xl font-extrabold font-poppins text-white">Resume Intelligence Engine</h2>
          <p className="text-slate-400 text-sm">Upload your PDF or DOCX resume to calculate ATS keywords compatibility and view suggestions.</p>
        </div>
      </div>

      {/* Drag and drop zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-3xl p-8 md:p-12 text-center cursor-pointer transition-all ${
          isDragActive ? 'border-brand-accent bg-brand-accent/5' : 'border-white/10 hover:border-brand-primary/40'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-4">
          <div className="p-4 bg-slate-900 border border-white/10 rounded-full text-brand-accent animate-float">
            <Upload className="w-8 h-8" />
          </div>
          <div>
            <p className="font-semibold text-white">Drag & Drop your resume here</p>
            <p className="text-xs text-slate-500 mt-1">Accepts PDF or Word documents (.docx) up to 5MB</p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="glass p-8 rounded-3xl border border-white/5 flex flex-col items-center space-y-4">
          <Loader className="w-8 h-8 text-brand-primary animate-spin" />
          <p className="text-sm text-slate-400">Parsing document structures & computing career indices...</p>
        </div>
      )}

      {/* Analysis Reports */}
      {analysis && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          {/* Main indices stats */}
          <div className="md:col-span-1 glass p-6 rounded-3xl border border-white/5 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">ATS Score</h3>
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                {/* Score bar */}
                <svg className="w-full h-full transform -rotate-95" viewBox="0 0 36 36">
                  <path
                    className="text-white/5"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-brand-accent"
                    strokeWidth="3.5"
                    strokeDasharray={`${analysis.ats_score}, 100`}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-extrabold text-white font-poppins">{analysis.ats_score}</span>
                  <span className="text-slate-500 text-[10px] block">out of 100</span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4">
              <span className="text-xs text-slate-400 block mb-1">Career Readiness Index</span>
              <span className="text-lg font-bold text-white font-poppins">{analysis.readiness_score}%</span>
            </div>

            <div className="border-t border-white/5 pt-4">
              <span className="text-xs text-slate-400 block mb-1">Experience Level Identified</span>
              <span className="text-sm font-semibold text-brand-secondary">{analysis.experience_level}</span>
            </div>

            <div className="border-t border-white/5 pt-6">
              <button
                onClick={() => navigate('/modules/skills')}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-bold text-xs transition-all shadow-md shadow-brand-primary/10 cursor-pointer flex items-center justify-center space-x-2 font-space tracking-wide"
              >
                <span>Proceed to Skill Gap Analyzer</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Details parsed + recommendations */}
          <div className="md:col-span-2 space-y-6">
            {/* Parsed details info */}
            <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Parsed Profile Identifiers</h3>
              
              <div>
                <span className="text-xs font-semibold text-slate-400 block mb-2">Extracted Tech Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.skills.map((s, idx) => (
                    <span key={idx} className="bg-brand-primary/10 border border-brand-primary/20 text-brand-accent text-xs px-2.5 py-1 rounded-xl">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-400 block mb-2">Projects Discovered</span>
                <div className="space-y-2.5">
                  {analysis.projects.map((p, idx) => (
                    <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <span className="text-white font-semibold text-xs block mb-1">{p.title}</span>
                      <p className="text-slate-400 text-xs">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Suggestions list */}
            <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Actionable improvement points</h3>
              <div className="space-y-3">
                {analysis.improvements.map((imp, idx) => (
                  <div key={idx} className="flex items-start space-x-3 p-3.5 bg-slate-900/60 rounded-xl border border-white/5">
                    <AlertCircle className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-white font-bold text-xs flex items-center">
                        <span>{imp.category}</span>
                        <span className="ml-2 text-[10px] text-brand-accent bg-brand-accent/10 px-1.5 py-0.5 rounded">
                          +{imp.impact_score} Impact
                        </span>
                      </h4>
                      <p className="text-slate-400 text-xs mt-1">{imp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
