import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Navigation from './components/Layout/Navigation'
import AuthForm from './components/Auth/AuthForm'
import Dashboard from './components/Dashboard/Dashboard'
import DailyPlanner from './components/Planner/DailyPlanner'
import WeeklyPlanner from './components/Planner/WeeklyPlanner'
import MonthlyPlanner from './components/Planner/MonthlyPlanner'
import YearlyPlanner from './components/Planner/YearlyPlanner'
import MoodTracker from './components/Mood/MoodTracker'
import Diary from './components/Diary/Diary'
import Reflections from './components/Reflections/Reflections'
import Export from './components/Export/Export'

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-mint-50 via-lavender-50 to-peach-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-mint-400 to-lavender-400 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-2xl">🌈</span>
          </div>
          <p className="text-gray-600">Loading Daily Hue...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  return <>{children}</>
}

const AppContent: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<AuthForm />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="min-h-screen">
                <Navigation />
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/daily" element={<DailyPlanner />} />
                  <Route path="/weekly" element={<WeeklyPlanner />} />
                  <Route path="/monthly" element={<MonthlyPlanner />} />
                  <Route path="/yearly" element={<YearlyPlanner />} />
                  <Route path="/mood" element={<MoodTracker />} />
                  <Route path="/diary" element={<Diary />} />
                  <Route path="/reflections" element={<Reflections />} />
                  <Route path="/export" element={<Export />} />
                </Routes>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App