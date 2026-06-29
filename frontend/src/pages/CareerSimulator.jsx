import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlayCircle, Award, Sparkles, TrendingUp, RefreshCw, Loader, ArrowRight } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function CareerSimulator() {
  const [scenarios, setScenarios] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState(null)
  const navigate = useNavigate()

  const runSimulation = async () => {
    setLoading(true)
    try {
      const response = await client.get('/simulator/simulate')
      setScenarios(response.data.scenarios)
      if (response.data.scenarios.length > 0) {
        setSelectedScenario(response.data.scenarios[0])
      }
      toast.success('Career simulations mapped successfully!')
    } catch (err) {
      console.error(err)
      toast.error('Simulation model calculation failed.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runSimulation()
  }, [])

  // Map charts for recharts
  const chartData = selectedScenario
    ? selectedScenario.salary_projection.map((val, idx) => ({
        name: idx === 0 ? 'Current' : `Year ${idx}`,
        salary: val / 100000
      }))
    : []

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
      <div className="flex items-center space-x-3 mb-2 justify-between">
        <div className="flex items-center space-x-3">
          <PlayCircle className="w-8 h-8 text-orange-500 animate-spin-slow" />
          <div>
            <h2 className="text-2xl font-extrabold font-poppins text-white">AI Future Career Simulator</h2>
            <p className="text-slate-400 text-sm">Flagship simulator projecting upskilling trajectory salary curves, promotion rates, and job multipliers.</p>
          </div>
        </div>

        <button
          onClick={runSimulation}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
          title="Recalculate Simulations"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="glass p-12 rounded-3xl border border-white/5 flex flex-col items-center space-y-4">
          <Loader className="w-8 h-8 text-brand-primary animate-spin" />
          <p className="text-slate-400 text-sm">Synthesizing professional paths & calculating path weights...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          {/* List of scenarios */}
          <div className="lg:col-span-1 space-y-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Select Upskilling Path</span>
            {scenarios.map((sc, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedScenario(sc)}
                className={`w-full text-left p-5 rounded-2xl border transition-all ${
                  selectedScenario?.scenario === sc.scenario
                    ? 'border-orange-500/40 bg-orange-500/10 text-white'
                    : 'border-white/5 bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <h4 className="font-bold text-sm mb-2">{sc.scenario.split(':')[0]}</h4>
                <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{sc.description}</p>
              </button>
            ))}
          </div>

          {/* Details & Interactive curves */}
          <div className="lg:col-span-2">
            {selectedScenario ? (
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-lg font-bold text-white font-poppins">{selectedScenario.scenario}</h3>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">{selectedScenario.description}</p>
                </div>

                {/* Sub statistics indicators */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Promotion Odds</span>
                      <strong className="text-white text-lg font-poppins">{selectedScenario.promotion_chance}%</strong>
                    </div>
                    <Award className="w-5 h-5 text-orange-400" />
                  </div>

                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Job Postings Mult.</span>
                      <strong className="text-white text-lg font-poppins">{selectedScenario.job_opportunities_multiplier}x</strong>
                    </div>
                    <Sparkles className="w-5 h-5 text-brand-accent animate-pulse" />
                  </div>
                </div>

                {/* Growth Chart */}
                <div className="space-y-4">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block flex items-center">
                    <TrendingUp className="w-3.5 h-3.5 mr-1 text-brand-primary" />
                    <span>Projected Salary Growth Path</span>
                  </span>

                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis stroke="#9ca3af" fontSize={11} dataKey="name" />
                        <YAxis stroke="#9ca3af" fontSize={11} unit="L" />
                        <Tooltip
                          contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                          labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                        />
                        <Line type="monotone" dataKey="salary" stroke="#f97316" strokeWidth={3} activeDot={{ r: 6 }} name="Salary (LPA)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass p-12 rounded-3xl border border-white/5 text-center text-slate-500 italic">
                Select an upskilling path simulation scenario from the side to map future outcomes.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Next step redirection card */}
      {scenarios.length > 0 && !loading && (
        <div className="glass p-6 rounded-3xl border border-white/5 flex flex-col sm:flex-row justify-between items-center bg-gradient-to-r from-brand-primary/5 to-brand-accent/5 gap-4 mt-8 animate-fade-in-spring">
          <div>
            <h4 className="text-white font-bold text-sm">Congratulations! You have completed all career planning stages.</h4>
            <p className="text-slate-400 text-xs mt-1">Review your updated dashboard trajectory, upskilled salary velocity index, and target role matches.</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent hover:from-brand-accent hover:to-brand-primary text-white font-bold text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center space-x-1.5 cursor-pointer shrink-0 font-space tracking-wide shadow-lg shadow-brand-primary/15"
          >
            <span>Return to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
    </ProfileGate>
  )
}
