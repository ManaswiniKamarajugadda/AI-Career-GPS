import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Lock, Mail, Loader2, ArrowRight } from 'lucide-react'
import client from '../api/client'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const setToken = useAuthStore((state) => state.setToken)
  const setUser = useAuthStore((state) => state.setUser)
  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!name || !email || !password) {
      toast.error('All fields are required.')
      return
    }

    setLoading(true)
    try {
      const response = await client.post('/auth/register', { name, email, password })
      const { access_token } = response.data
      setToken(access_token)

      // Fetch user profile
      const meResponse = await client.get('/auth/me')
      setUser(meResponse.data)
      
      toast.success('Registration Successful! Complete your profile parameter setup next.')
      navigate('/profile-setup')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.detail || 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative z-10 w-full max-w-md mx-auto py-20 px-6">
      <div className="glass p-8 rounded-3xl border shadow-2xl flex flex-col items-center" style={{ borderColor: 'var(--theme-border)' }}>
        <h2 className="text-3xl font-bold font-poppins mb-2" style={{ color: 'var(--theme-text-primary)' }}>Create Account</h2>
        <p className="text-sm mb-6 text-center" style={{ color: 'var(--theme-text-secondary)' }}>Set up your profile to activate your career roadmap &amp; learning tracker.</p>

        <form onSubmit={handleRegister} className="w-full space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider block" style={{ color: 'var(--theme-text-muted)' }}>Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="theme-input !pl-11 !py-3"
              />
            </div>
          </div>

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
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-xs text-center" style={{ color: 'var(--theme-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="text-brand-accent hover:underline font-semibold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
