import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import FloatingAI from './components/FloatingAI'
import ParticleBackground from './components/ParticleBackground'

import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ProfileSetup from './pages/ProfileSetup'
import ResumeIntelligence from './pages/ResumeIntelligence'
import SkillGapAnalyzer from './pages/SkillGapAnalyzer'
import CareerPathPredictor from './pages/CareerPathPredictor'
import LearningRoadmap from './pages/LearningRoadmap'
import JobRecommendations from './pages/JobRecommendations'
import SalaryPredictor from './pages/SalaryPredictor'
import IndustryTrends from './pages/IndustryTrends'
import CareerSimulator from './pages/CareerSimulator'
import AdminDashboard from './pages/AdminDashboard'

import { useAuthStore } from './store/authStore'

// Helper layout component for private routes
function PrivateLayout({ children }) {
  const token = useAuthStore((state) => state.token)
  
  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[calc(100vh-73px)] relative z-10">
      <Sidebar />
      <main className="flex-1 flex justify-center overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  const initTheme = useAuthStore((state) => state.initTheme)

  useEffect(() => {
    initTheme()
  }, [initTheme])

  return (
    <BrowserRouter>
      <div id="app-root" className="min-h-screen font-sans flex flex-col relative select-none">
        
        {/* Dynamic canvas backdrop lines */}
        <ParticleBackground />

        <Navbar />

        {/* Global Toasts */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: 'var(--theme-glass-bg)',
              color: 'var(--theme-text-primary)',
              border: '1px solid var(--theme-border)',
              backdropFilter: 'blur(10px)'
            }
          }}
        />

        <div className="flex-1 flex">
          <Routes>
            {/* Public paths */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated workspace paths */}
            <Route path="/dashboard" element={
              <PrivateLayout>
                <Dashboard />
              </PrivateLayout>
            } />
            <Route path="/profile-setup" element={
              <PrivateLayout>
                <ProfileSetup />
              </PrivateLayout>
            } />
            <Route path="/modules/resume" element={
              <PrivateLayout>
                <ResumeIntelligence />
              </PrivateLayout>
            } />
            <Route path="/modules/skills" element={
              <PrivateLayout>
                <SkillGapAnalyzer />
              </PrivateLayout>
            } />
            <Route path="/modules/careers" element={
              <PrivateLayout>
                <CareerPathPredictor />
              </PrivateLayout>
            } />
            <Route path="/modules/roadmaps" element={
              <PrivateLayout>
                <LearningRoadmap />
              </PrivateLayout>
            } />
            <Route path="/modules/jobs" element={
              <PrivateLayout>
                <JobRecommendations />
              </PrivateLayout>
            } />
            <Route path="/modules/salary" element={
              <PrivateLayout>
                <SalaryPredictor />
              </PrivateLayout>
            } />
            <Route path="/modules/trends" element={
              <PrivateLayout>
                <IndustryTrends />
              </PrivateLayout>
            } />
            <Route path="/modules/simulator" element={
              <PrivateLayout>
                <CareerSimulator />
              </PrivateLayout>
            } />
            <Route path="/admin" element={
              <PrivateLayout>
                <AdminDashboard />
              </PrivateLayout>
            } />

            {/* Catch-all redirects */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        {/* Global floating support coach chat bubble */}
        <FloatingAI />
      </div>
    </BrowserRouter>
  )
}
