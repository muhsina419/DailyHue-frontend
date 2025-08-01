import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameMonth, isSameDay } from 'date-fns'
import { 
  Calendar, 
  Plus, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Target,
  CheckSquare,
  Star,
  Save
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface MonthlyPlan {
  id?: string
  month: string
  year: number
  goals: string[]
  habit_tracker: {
    [habitName: string]: {
      [date: string]: boolean
    }
  }
  important_dates: Array<{
    id: string
    date: string
    title: string
    description: string
  }>
}

const MonthlyPlanner: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [monthlyPlan, setMonthlyPlan] = useState<MonthlyPlan>({
    month: format(currentMonth, 'MMMM'),
    year: currentMonth.getFullYear(),
    goals: [],
    habit_tracker: {},
    important_dates: []
  })
  const [loading, setLoading] = useState(false)
  const [newGoal, setNewGoal] = useState('')
  const [newHabit, setNewHabit] = useState('')
  const [newImportantDate, setNewImportantDate] = useState({ date: '', title: '', description: '' })
  const [showDateForm, setShowDateForm] = useState(false)

  const { user } = useAuth()

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  useEffect(() => {
    if (user) {
      fetchMonthlyPlan()
    }
  }, [currentMonth, user])

  const fetchMonthlyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('monthly_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('month', format(currentMonth, 'MMMM'))
        .eq('year', currentMonth.getFullYear())
        .single()

      if (data) {
        setMonthlyPlan(data)
      } else {
        setMonthlyPlan({
          month: format(currentMonth, 'MMMM'),
          year: currentMonth.getFullYear(),
          goals: [],
          habit_tracker: {},
          important_dates: []
        })
      }
    } catch (error) {
      console.error('Error fetching monthly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveMonthlyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('monthly_plans')
        .upsert({
          ...monthlyPlan,
          user_id: user.id,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving monthly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const addGoal = () => {
    if (newGoal.trim()) {
      setMonthlyPlan(prev => ({
        ...prev,
        goals: [...prev.goals, newGoal.trim()]
      }))
      setNewGoal('')
    }
  }

  const removeGoal = (index: number) => {
    setMonthlyPlan(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }))
  }

  const addHabit = () => {
    if (newHabit.trim() && !monthlyPlan.habit_tracker[newHabit.trim()]) {
      setMonthlyPlan(prev => ({
        ...prev,
        habit_tracker: {
          ...prev.habit_tracker,
          [newHabit.trim()]: {}
        }
      }))
      setNewHabit('')
    }
  }

  const removeHabit = (habitName: string) => {
    setMonthlyPlan(prev => {
      const newTracker = { ...prev.habit_tracker }
      delete newTracker[habitName]
      return {
        ...prev,
        habit_tracker: newTracker
      }
    })
  }

  const toggleHabit = (habitName: string, date: string) => {
    setMonthlyPlan(prev => ({
      ...prev,
      habit_tracker: {
        ...prev.habit_tracker,
        [habitName]: {
          ...prev.habit_tracker[habitName],
          [date]: !prev.habit_tracker[habitName]?.[date]
        }
      }
    }))
  }

  const addImportantDate = () => {
    if (newImportantDate.date && newImportantDate.title) {
      const importantDate = {
        id: Date.now().toString(),
        ...newImportantDate
      }
      setMonthlyPlan(prev => ({
        ...prev,
        important_dates: [...prev.important_dates, importantDate]
      }))
      setNewImportantDate({ date: '', title: '', description: '' })
      setShowDateForm(false)
    }
  }

  const removeImportantDate = (id: string) => {
    setMonthlyPlan(prev => ({
      ...prev,
      important_dates: prev.important_dates.filter(date => date.id !== id)
    }))
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1))
  }

  const getHabitCompletionRate = (habitName: string) => {
    const habitData = monthlyPlan.habit_tracker[habitName] || {}
    const completedDays = Object.values(habitData).filter(Boolean).length
    return Math.round((completedDays / monthDays.length) * 100)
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Monthly Planner</h1>
            <p className="text-gray-600">Track habits, goals, and important dates</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="text-lg font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronRight size={24} />
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveMonthlyPlan}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              <Save size={20} />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </motion.button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Left Column - Goals and Important Dates */}
          <div className="lg:col-span-1 space-y-6">
            {/* Monthly Goals */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Target className="mr-2 text-mint-500" size={20} />
                Monthly Goals
              </h2>

              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  placeholder="Add a goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                  className="flex-1 px-3 py-2 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-mint-300 text-sm"
                />
                <button
                  onClick={addGoal}
                  className="px-3 py-2 bg-mint-400 text-white rounded-lg hover:bg-mint-500 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="space-y-2">
                {monthlyPlan.goals.map((goal, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-white/50 rounded-lg">
                    <span className="flex-1 text-sm text-gray-800">{goal}</span>
                    <button
                      onClick={() => removeGoal(index)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Important Dates */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <Star className="mr-2 text-peach-500" size={20} />
                  Important Dates
                </h2>
                <button
                  onClick={() => setShowDateForm(!showDateForm)}
                  className="px-3 py-2 bg-peach-400 text-white rounded-lg hover:bg-peach-500 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              {showDateForm && (
                <div className="bg-peach-50 rounded-lg p-3 mb-4 space-y-2">
                  <input
                    type="date"
                    value={newImportantDate.date}
                    onChange={(e) => setNewImportantDate(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-peach-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Event title"
                    value={newImportantDate.title}
                    onChange={(e) => setNewImportantDate(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-peach-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newImportantDate.description}
                    onChange={(e) => setNewImportantDate(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-peach-300 text-sm"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowDateForm(false)}
                      className="px-3 py-1 text-gray-600 hover:text-gray-800 transition-colors text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addImportantDate}
                      className="px-3 py-1 bg-peach-400 text-white rounded-lg hover:bg-peach-500 transition-colors text-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {monthlyPlan.important_dates.map((date) => (
                  <div key={date.id} className="p-2 bg-white/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-800">{date.title}</div>
                        <div className="text-xs text-gray-600">{format(new Date(date.date), 'MMM d, yyyy')}</div>
                        {date.description && (
                          <div className="text-xs text-gray-500 mt-1">{date.description}</div>
                        )}
                      </div>
                      <button
                        onClick={() => removeImportantDate(date.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Habit Tracker */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <CheckSquare className="mr-2 text-lavender-500" />
                  Habit Tracker
                </h2>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add new habit..."
                    value={newHabit}
                    onChange={(e) => setNewHabit(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addHabit()}
                    className="px-3 py-2 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm"
                  />
                  <button
                    onClick={addHabit}
                    className="px-3 py-2 bg-lavender-400 text-white rounded-lg hover:bg-lavender-500 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {Object.keys(monthlyPlan.habit_tracker).length > 0 ? (
                <div className="space-y-6">
                  {Object.entries(monthlyPlan.habit_tracker).map(([habitName, habitData]) => (
                    <div key={habitName} className="bg-gradient-to-r from-white/60 to-white/40 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-gray-800">{habitName}</h3>
                          <div className="bg-lavender-100 px-2 py-1 rounded-full">
                            <span className="text-xs font-medium text-lavender-700">
                              {getHabitCompletionRate(habitName)}% complete
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => removeHabit(habitName)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {monthDays.map((day) => {
                          const dateKey = format(day, 'yyyy-MM-dd')
                          const isCompleted = habitData[dateKey] || false
                          const isToday = isSameDay(day, new Date())

                          return (
                            <button
                              key={dateKey}
                              onClick={() => toggleHabit(habitName, dateKey)}
                              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all duration-200 ${
                                isCompleted
                                  ? 'bg-lavender-400 text-white shadow-md'
                                  : isToday
                                  ? 'bg-mint-200 text-mint-800 border-2 border-mint-400'
                                  : 'bg-white/50 text-gray-600 hover:bg-white/80'
                              }`}
                            >
                              {format(day, 'd')}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <CheckSquare size={48} className="mx-auto mb-4 text-gray-300" />
                  <p>No habits added yet. Start tracking your daily habits!</p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default MonthlyPlanner