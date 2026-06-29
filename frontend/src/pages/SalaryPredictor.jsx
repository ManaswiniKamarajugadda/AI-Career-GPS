import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { DollarSign, TrendingUp, Sparkles, Loader, ArrowUpRight, Coins, ArrowRight } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function SalaryPredictor() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const fetchSalaryData = async () => {
    setLoading(true)
    try {
      const response = await client.get('/salary/predict')
      setData(response.data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to predict salary projections.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSalaryData()
  }, [])

  // Format chart data
  const chartData = data
    ? [
        { name: 'Current', salary: data.current_market_salary / 100000 },
        ...data.future_projection_5yr.map((val, idx) => ({
          name: `Year ${idx + 1}`,
          salary: val / 100000
        }))
      ]
    : []

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 bg-brand-accent/10 border border-brand-accent/35 text-brand-accent rounded-2xl">
            <DollarSign className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold font-space text-white">Salary Projection Engine</h2>
            <p className="text-slate-400 text-xs font-medium">Predict current market values and simulate "what if" upskilling growth curves.</p>
          </div>
        </div>

        {loading ? (
          <div className="glass p-16 rounded-3xl border border-white/5 flex flex-col items-center space-y-4 justify-center">
            <Loader className="w-8 h-8 text-brand-accent animate-spin" />
            <p className="text-slate-400 text-xs font-bold tracking-wide">MODELING REGIONAL COEFFICIENTS AND SCALING FORECASTS...</p>
          </div>
        ) : (
          data && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-spring">
              
              {/* Left Column: Valuation Stats & Upgrades */}
              <div className="lg:col-span-1 space-y-6 flex flex-col justify-between">
                
                {/* Base Valuation Card */}
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-4 bg-black/10 relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-space">
                    Base Market Valuation
                  </span>
                  
                  <div>
                    <span className="text-3xl font-extrabold text-white font-space flex items-center">
                      <Coins className="w-7 h-7 mr-2 text-brand-accent" />
                      ₹{(data.current_market_salary / 100000).toFixed(1)} LPA
                    </span>
                    <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                      Estimated starting valuation based on parsed keywords, education levels, and active experience coordinates.
                    </p>
                  </div>
                </div>

                {/* What if scenario simulator cards */}
                <div className="glass p-6 rounded-3xl border border-white/5 space-y-4 flex-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-1.5 font-space">
                    <Sparkles className="w-4 h-4 text-brand-accent animate-pulse" />
                    <span>What-If Simulations</span>
                  </h3>

                  <div className="space-y-3 mt-2">
                    {data.scenarios.map((sc, idx) => (
                      <div key={idx} className="p-3 bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 hover:border-brand-primary/15 transition-all rounded-2xl flex items-center justify-between">
                        <div>
                          <span className="text-white text-xs font-bold font-space block">{sc.upskill_name}</span>
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Projected payout</span>
                        </div>
                        <div className="text-right ml-4 shrink-0">
                          <strong className="text-brand-accent text-sm font-space block">₹{(sc.salary_projection / 100000).toFixed(1)} LPA</strong>
                          <span className="text-emerald-400 text-[10px] font-extrabold flex items-center justify-end">
                            <ArrowUpRight className="w-3 h-3 mr-0.5" />
                            +{((sc.multiplier - 1) * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Custom Area Projection Chart */}
              <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-white/5 flex flex-col justify-between space-y-4">
                
                <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2 font-space">
                  <TrendingUp className="w-4 h-4 text-brand-primary" />
                  <span>5-Year Market Projections</span>
                </h3>

                <div className="h-[300px] w-full mt-4 text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis stroke="#94A3B8" fontSize={9} dataKey="name" />
                      <YAxis stroke="#94A3B8" fontSize={9} unit="L" />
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
                        dataKey="salary"
                        stroke="#8B5CF6"
                        fillOpacity={1}
                        fill="url(#chartGrad)"
                        strokeWidth={2.5}
                        name="Valuation (LPA)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <p className="text-[10px] text-slate-500 leading-relaxed border-t border-white/5 pt-3">
                  * Note: Projections assume periodic upskilling cycles. Core values fluctuate depending on dynamic regional compensation metrics.
                </p>
              </div>

            </div>
          )
        )}

        {/* Next step redirection card */}
        {data && !loading && (
          <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row justify-between items-center bg-gradient-to-r from-brand-primary/5 to-brand-accent/5 gap-4 mt-8 animate-fade-in-spring">
            <div>
              <h4 className="text-white font-bold text-sm">Next Step: Analyze Global Hiring & Industry Trends</h4>
              <p className="text-slate-400 text-xs mt-1">Examine YoY developer demand indexes, emerging technology vectors, and top active hiring employers.</p>
            </div>
            <button
              onClick={() => navigate('/modules/trends')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent hover:from-brand-accent hover:to-brand-primary text-white font-bold text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center space-x-1.5 cursor-pointer shrink-0 font-space tracking-wide shadow-lg shadow-brand-primary/15"
            >
              <span>View Industry Trends</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </ProfileGate>
  )
}
