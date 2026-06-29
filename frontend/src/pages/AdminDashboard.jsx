import React, { useState, useEffect } from 'react'
import { Shield, Users, Briefcase, Map, Loader } from 'lucide-react'
import client from '../api/client'
import toast from 'react-hot-toast'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchAdminData = async () => {
    setLoading(true)
    try {
      const response = await client.get('/admin/analytics')
      setData(response.data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to query admin statistics reports.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
      <div className="flex items-center space-x-3 mb-2 border-b border-white/5 pb-4">
        <Shield className="w-8 h-8 text-brand-accent animate-pulse" />
        <div>
          <h2 className="text-2xl font-extrabold font-poppins text-white">System Admin Control</h2>
          <p className="text-slate-400 text-sm">Monitor platform telemetry, user registration volumes, and search query trends.</p>
        </div>
      </div>

      {loading ? (
        <div className="glass p-12 rounded-3xl border border-white/5 flex flex-col items-center space-y-4">
          <Loader className="w-8 h-8 text-brand-primary animate-spin" />
          <p className="text-slate-400 text-sm">Querying database indexes & summarizing counts...</p>
        </div>
      ) : (
        data && (
          <div className="space-y-8 animate-fade-in">
            {/* Top Cards count */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass p-6 rounded-3xl border border-white/5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Registered Users</span>
                  <strong className="text-white text-3xl font-poppins">{data.active_users}</strong>
                </div>
                <Users className="w-8 h-8 text-brand-primary" />
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Total Jobs Indexed</span>
                  <strong className="text-white text-3xl font-poppins">{data.total_jobs_tracked}</strong>
                </div>
                <Briefcase className="w-8 h-8 text-brand-accent animate-bounce" />
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Roadmaps Created</span>
                  <strong className="text-white text-3xl font-poppins">{data.total_roadmaps_generated}</strong>
                </div>
                <Map className="w-8 h-8 text-brand-secondary" />
              </div>
            </div>

            {/* Popular Tracks & Top Skills Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Popular Target Careers</h3>
                <div className="space-y-3">
                  {data.popular_careers.map((c, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3.5 bg-white/5 rounded-xl border border-white/5 text-xs">
                      <span className="text-white font-semibold">{c.name}</span>
                      <strong className="text-brand-accent">{c.count} queries</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Top Searched Skills</h3>
                <div className="space-y-3">
                  {data.top_skills.map((s, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3.5 bg-white/5 rounded-xl border border-white/5 text-xs">
                      <span className="text-white font-semibold">{s.name}</span>
                      <strong className="text-brand-secondary">{s.count} tags</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  )
}
