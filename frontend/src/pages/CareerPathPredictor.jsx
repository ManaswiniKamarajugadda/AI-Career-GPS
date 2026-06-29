import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, Compass, ArrowRight, Loader } from 'lucide-react'
import client from '../api/client'
import toast from 'react-hot-toast'
import ProfileGate from '../components/ProfileGate'

export default function CareerPathPredictor() {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedPath, setSelectedPath] = useState(null)
  const navigate = useNavigate()

  const fetchPredictions = async () => {
    setLoading(true)
    try {
      const response = await client.get('/careers/predict')
      setPredictions(response.data.predictions)
      if (response.data.predictions.length > 0) {
        setSelectedPath(response.data.predictions[0])
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to predict suitable paths.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPredictions()
  }, [])

  return (
    <ProfileGate>
      <div className="flex-1 p-6 md:p-8 space-y-8 max-w-5xl w-full">
      <div className="flex items-center space-x-3 mb-2">
        <TrendingUp className="w-8 h-8 text-brand-primary" />
        <div>
          <h2 className="text-2xl font-extrabold font-poppins text-white">Career Path Predictor</h2>
          <p className="text-slate-400 text-sm">Analyze your profile syntax patterns to identify the top 5 fitting trajectories.</p>
        </div>
      </div>

      {loading ? (
        <div className="glass p-12 rounded-3xl border border-white/5 flex flex-col items-center space-y-4">
          <Loader className="w-8 h-8 text-brand-primary animate-spin" />
          <p className="text-slate-400 text-sm">Evaluating market indicators & indexing career nodes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          {/* Top 5 list */}
          <div className="lg:col-span-1 space-y-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Suitable Career Tracks</span>
            {predictions.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedPath(p)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selectedPath?.title === p.title
                    ? 'border-brand-primary bg-brand-primary/15 text-white'
                    : 'border-white/5 bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-sm">{p.title}</span>
                  <span className="text-xs text-brand-accent font-semibold">{(p.probability * 100).toFixed(0)}% Match</span>
                </div>
                <div className="flex space-x-2 text-[10px] text-slate-400">
                  <span className="uppercase tracking-wider font-semibold">{p.growth_potential}</span>
                  <span>•</span>
                  <span>{p.salary_range}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Active path roadmap details */}
          <div className="lg:col-span-2">
            {selectedPath ? (
              <div className="glass p-6 rounded-3xl border border-white/5 space-y-6">
                <div className="flex justify-between items-start border-b border-white/5 pb-4">
                  <div>
                    <span className="text-xs uppercase font-bold text-brand-accent tracking-widest block">Detailed Prediction</span>
                    <h3 className="text-xl font-bold text-white font-poppins mt-0.5">{selectedPath.title}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Growth Curve</span>
                    <span className="text-xs font-semibold text-emerald-400">{selectedPath.demand_trend}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Accelerated Career Roadmap</span>
                  
                  {/* Timeline roadmaps */}
                  <div className="relative border-l-2 border-brand-primary/20 pl-6 ml-3 space-y-6">
                    {selectedPath.roadmap.map((node, i) => (
                      <div key={i} className="relative">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] top-1 w-4 h-4 bg-brand-primary border border-slate-900 rounded-full animate-pulse-slow" />
                        <div>
                          <span className="text-[11px] text-brand-accent font-semibold block">{node.timeframe}</span>
                          <h4 className="text-white font-bold text-sm mt-0.5">{node.phase}</h4>
                          <ul className="mt-1.5 space-y-1">
                            {node.goals.map((goal, gi) => (
                              <li key={gi} className="flex items-center space-x-2 text-xs text-slate-400">
                                <span className="w-1.5 h-1.5 bg-brand-secondary rounded-full shrink-0" />
                                <span>{goal}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-4 border-t border-white/5 mt-4">
                    <button
                      onClick={() => {
                        toast.success(`Redirecting to custom learning roadmap for ${selectedPath.title}...`)
                        navigate(`/modules/roadmaps?role=${encodeURIComponent(selectedPath.title)}`)
                      }}
                      className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-secondary text-white font-bold text-xs transition-all flex items-center space-x-1.5 cursor-pointer shadow-md shadow-brand-primary/10 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <span>Generate Learning Roadmap</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass p-12 rounded-3xl border border-white/5 text-center text-slate-500 italic text-sm">
                Select a predicted track from the list to view its custom training roadmap.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    </ProfileGate>
  )
}
