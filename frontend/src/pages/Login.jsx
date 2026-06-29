import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, Loader2, ArrowRight } from 'lucide-react'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  
  const setToken = useAuthStore((state) => state.setToken)
  const setUser = useAuthStore((state) => state.setUser)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please fill in all fields.')
      return
    }

    setLoading(true)
    try {
      const response = await client.post('/auth/login', { email, password })
      const { access_token } = response.data
      
      setToken(access_token)

      // Fetch user profile info
      const meResponse = await client.get('/auth/me')
      setUser(meResponse.data)
      
      toast.success('Login Successful!')
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.detail || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative z-10 w-full max-w-md mx-auto py-20 px-6">
      <div className="glass p-8 rounded-3xl border shadow-2xl flex flex-col items-center" style={{ borderColor: 'var(--theme-border)' }}>
        <h2 className="text-3xl font-bold font-poppins mb-2" style={{ color: 'var(--theme-text-primary)' }}>Welcome Back</h2>
        <p className="text-sm mb-6 text-center" style={{ color: 'var(--theme-text-secondary)' }}>Enter your credentials to access your Career Navigation workspace.</p>

        <form onSubmit={handleLogin} className="w-full space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider block" style={{ color: 'var(--theme-text-muted)' }}>Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="theme-input !pl-11 !py-3"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider block" style={{ color: 'var(--theme-text-muted)' }}>Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="theme-input !pl-11 !py-3"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-secondary hover:to-brand-primary text-white font-semibold py-3.5 rounded-xl transition-all cursor-pointer shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-xs text-center" style={{ color: 'var(--theme-text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-accent hover:underline font-semibold">
            Create Account
          </Link>
        </div>

        {/* Quick Demo Login Credentials alert */}
        <div className="mt-6 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-300 w-full">
          <strong>Pro-Tip (Demo Credentials):</strong><br />
          Email: <code className="bg-indigo-950 px-1 py-0.5 rounded text-white">admin@aicg.com</code><br />
          Password: <code className="bg-indigo-950 px-1 py-0.5 rounded text-white">admin123</code> (includes pre-seeded mock profile data)
        </div>
      </div>
    </div>
  )
}
