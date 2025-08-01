import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, addYears, subYears } from 'date-fns'
import { 
  Calendar, 
  Plus, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Trophy,
  Clock,
  TrendingUp,
  Save
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface Milestone {
  id: string
  title: string
  description: string
  target_date: string
  completed: boolean
  category: string
}

interface Countdown {
  id: string
  title: string
  date: string
  description: string
}

interface YearlyPlan {
  id?: string
  year: number
  milestones: Milestone[]
  countdowns: Countdown[]
  progress_summary: string
}

const YearlyPlanner: React.FC = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
  const [yearlyPlan, setYearlyPlan] = useState<YearlyPlan>({
    year: currentYear,
    milestones: [],
    countdowns: [],
    progress_summary: ''
  })
  const [loading, setLoading] = useState(false)
  const [newMilestone, setNewMilestone] = useState({
    title: '',
    description: '',
    target_date: '',
    category: 'personal'
  })
  const [newCountdown, setNewCountdown] = useState({
    title: '',
    date: '',
    description: ''
  })
  const [showMilestoneForm, setShowMilestoneForm] = useState(false)
  const [showCountdownForm, setShowCountdownForm] = useState(false)

  const { user } = useAuth()

  const categories = [
    { value: 'personal', label: 'Personal', color: 'bg-mint-100 text-mint-700' },
    { value: 'career', label: 'Career', color: 'bg-lavender-100 text-lavender-700' },
    { value: 'health', label: 'Health', color: 'bg-peach-100 text-peach-700' },
    { value: 'finance', label: 'Finance', color: 'bg-green-100 text-green-700' },
    { value: 'education', label: 'Education', color: 'bg-blue-100 text-blue-700' },
    { value: 'relationships', label: 'Relationships', color: 'bg-pink-100 text-pink-700' }
  ]

  useEffect(() => {
    if (user) {
      fetchYearlyPlan()
    }
  }, [currentYear, user])

  const fetchYearlyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('yearly_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', currentYear)
        .single()

      if (data) {
        setYearlyPlan(data)
      } else {
        setYearlyPlan({
          year: currentYear,
          milestones: [],
          countdowns: [],
          progress_summary: ''
        })
      }
    } catch (error) {
      console.error('Error fetching yearly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveYearlyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('yearly_plans')
        .upsert({
          ...yearlyPlan,
          user_id: user.id,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving yearly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const addMilestone = () => {
    if (newMilestone.title && newMilestone.target_date) {
      const milestone: Milestone = {
        id: Date.now().toString(),
        ...newMilestone,
        completed: false
      }
      setYearlyPlan(prev => ({
        ...prev,
        milestones: [...prev.milestones, milestone]
      }))
      setNewMilestone({ title: '', description: '', target_date: '', category: 'personal' })
      setShowMilestoneForm(false)
    }
  }

  const toggleMilestone = (id: string) => {
    setYearlyPlan(prev => ({
      ...prev,
      milestones: prev.milestones.map(milestone =>
        milestone.id === id ? { ...milestone, completed: !milestone.completed } : milestone
      )
    }))
  }

  const removeMilestone = (id: string) => {
    setYearlyPlan(prev => ({
      ...prev,
      milestones: prev.milestones.filter(milestone => milestone.id !== id)
    }))
  }

  const addCountdown = () => {
    if (newCountdown.title && newCountdown.date) {
      const countdown: Countdown = {
        id: Date.now().toString(),
        ...newCountdown
      }
      setYearlyPlan(prev => ({
        ...prev,
        countdowns: [...prev.countdowns, countdown]
      }))
      setNewCountdown({ title: '', date: '', description: '' })
      setShowCountdownForm(false)
    }
  }

  const removeCountdown = (id: string) => {
    setYearlyPlan(prev => ({
      ...prev,
      countdowns: prev.countdowns.filter(countdown => countdown.id !== id)
    }))
  }

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentYear(prev => direction === 'prev' ? prev - 1 : prev + 1)
  }

  const getDaysUntil = (date: string) => {
    const targetDate = new Date(date)
    const today = new Date()
    const diffTime = targetDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getCompletionRate = () => {
    if (yearlyPlan.milestones.length === 0) return 0
    const completed = yearlyPlan.milestones.filter(m => m.completed).length
    return Math.round((completed / yearlyPlan.milestones.length) * 100)
  }

  const getCategoryColor = (category: string) => {
    return categories.find(cat => cat.value === category)?.color || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="ml-0 md:ml-64 min-h-screen bg-gradient-to-br from-mint-50 via-lavender-50 to-peach-50 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Yearly Planner</h1>
            <p className="text-gray-600">Set milestones and track your annual progress</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <button
              onClick={() => navigateYear('prev')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="text-lg font-semibold">{currentYear}</span>
            <button
              onClick={() => navigateYear('next')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronRight size={24} />
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveYearlyPlan}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              <Save size={20} />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </motion.button>
          </div>
        </div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-mint-100 to-lavender-100 rounded-3xl p-6 mb-8 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Year Progress</h2>
              <p className="text-gray-600">
                {yearlyPlan.milestones.filter(m => m.completed).length} of {yearlyPlan.milestones.length} milestones completed
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-mint-600">{getCompletionRate()}%</div>
              <div className="text-sm text-gray-600">Complete</div>
            </div>
          </div>
          <div className="mt-4 bg-white/50 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-mint-400 to-lavender-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${getCompletionRate()}%` }}
            />
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Milestones */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Trophy className="mr-2 text-mint-500" />
                  Milestones
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowMilestoneForm(!showMilestoneForm)}
                  className="px-4 py-2 bg-mint-400 text-white rounded-xl hover:bg-mint-500 transition-colors flex items-center space-x-2"
                >
                  <Plus size={16} />
                  <span>Add Milestone</span>
                </motion.button>
              </div>

              {showMilestoneForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-mint-50 rounded-xl p-4 mb-6 space-y-3"
                >
                  <input
                    type="text"
                    placeholder="Milestone title"
                    value={newMilestone.title}
                    onChange={(e) => setNewMilestone(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-mint-300"
                  />
                  <textarea
                    placeholder="Description"
                    value={newMilestone.description}
                    onChange={(e) => setNewMilestone(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-mint-300 h-20 resize-none"
                  />
                  <div className="flex space-x-3">
                    <input
                      type="date"
                      value={newMilestone.target_date}
                      onChange={(e) => setNewMilestone(prev => ({ ...prev, target_date: e.target.value }))}
                      className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-mint-300"
                    />
                    <select
                      value={newMilestone.category}
                      onChange={(e) => setNewMilestone(prev => ({ ...prev, category: e.target.value }))}
                      className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-mint-300"
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowMilestoneForm(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addMilestone}
                      className="px-4 py-2 bg-mint-400 text-white rounded-lg hover:bg-mint-500 transition-colors"
                    >
                      Add Milestone
                    </button>
                  </div>
                </motion.div>
              )}

              <div className="space-y-4">
                {yearlyPlan.milestones.map((milestone) => (
                  <motion.div
                    key={milestone.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      milestone.completed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-white/50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <button
                        onClick={() => toggleMilestone(milestone.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 ${
                          milestone.completed
                            ? 'bg-green-400 border-green-400 text-white'
                            : 'border-gray-300 hover:border-mint-400'
                        }`}
                      >
                        {milestone.completed && <Trophy size={14} />}
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className={`font-semibold ${milestone.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                            {milestone.title}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(milestone.category)}`}>
                              {categories.find(cat => cat.value === milestone.category)?.label}
                            </span>
                            <button
                              onClick={() => removeMilestone(milestone.id)}
                              className="text-red-400 hover:text-red-600 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                        {milestone.description && (
                          <p className={`text-sm mb-2 ${milestone.completed ? 'text-gray-400' : 'text-gray-600'}`}>
                            {milestone.description}
                          </p>
                        )}
                        <div className="text-sm text-gray-500">
                          Target: {format(new Date(milestone.target_date), 'MMM d, yyyy')}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Progress Summary */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <TrendingUp className="mr-2 text-peach-500" />
                Progress Summary
              </h2>
              <textarea
                placeholder="Reflect on your progress, achievements, and learnings this year..."
                value={yearlyPlan.progress_summary}
                onChange={(e) => setYearlyPlan(prev => ({ ...prev, progress_summary: e.target.value }))}
                className="w-full h-32 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-peach-300 resize-none"
              />
            </motion.div>
          </div>

          {/* Right Column - Countdowns */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <Clock className="mr-2 text-lavender-500" size={20} />
                  Countdowns
                </h2>
                <button
                  onClick={() => setShowCountdownForm(!showCountdownForm)}
                  className="px-3 py-2 bg-lavender-400 text-white rounded-lg hover:bg-lavender-500 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              {showCountdownForm && (
                <div className="bg-lavender-50 rounded-lg p-3 mb-4 space-y-2">
                  <input
                    type="text"
                    placeholder="Event title"
                    value={newCountdown.title}
                    onChange={(e) => setNewCountdown(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm"
                  />
                  <input
                    type="date"
                    value={newCountdown.date}
                    onChange={(e) => setNewCountdown(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newCountdown.description}
                    onChange={(e) => setNewCountdown(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowCountdownForm(false)}
                      className="px-3 py-1 text-gray-600 hover:text-gray-800 transition-colors text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addCountdown}
                      className="px-3 py-1 bg-lavender-400 text-white rounded-lg hover:bg-lavender-500 transition-colors text-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {yearlyPlan.countdowns.map((countdown) => {
                  const daysUntil = getDaysUntil(countdown.date)
                  return (
                    <div key={countdown.id} className="p-3 bg-white/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-800 text-sm">{countdown.title}</h3>
                        <button
                          onClick={() => removeCountdown(countdown.id)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${daysUntil < 0 ? 'text-gray-400' : daysUntil < 30 ? 'text-red-500' : 'text-lavender-600'}`}>
                          {Math.abs(daysUntil)}
                        </div>
                        <div className="text-xs text-gray-600">
                          {daysUntil < 0 ? 'days ago' : 'days left'}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 text-center mt-1">
                        {format(new Date(countdown.date), 'MMM d, yyyy')}
                      </div>
                      {countdown.description && (
                        <div className="text-xs text-gray-600 mt-2">{countdown.description}</div>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default YearlyPlanner