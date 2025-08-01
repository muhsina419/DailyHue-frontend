import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, startOfWeek, addDays, addWeeks, subWeeks } from 'date-fns'
import { 
  Calendar, 
  Plus, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Target,
  BookOpen,
  Save,
  Edit3
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface WeeklyPlan {
  id?: string
  week_start: string
  goals: string[]
  notes: string
  daily_layout: {
    [key: string]: {
      focus: string
      tasks: string[]
      notes: string
    }
  }
}

const WeeklyPlanner: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>({
    week_start: format(currentWeek, 'yyyy-MM-dd'),
    goals: [],
    notes: '',
    daily_layout: {}
  })
  const [loading, setLoading] = useState(false)
  const [newGoal, setNewGoal] = useState('')
  const [editingDay, setEditingDay] = useState<string | null>(null)

  const { user } = useAuth()

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i))
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  useEffect(() => {
    if (user) {
      fetchWeeklyPlan()
    }
  }, [currentWeek, user])

  const fetchWeeklyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('weekly_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('week_start', format(currentWeek, 'yyyy-MM-dd'))
        .single()

      if (data) {
        setWeeklyPlan(data)
      } else {
        setWeeklyPlan({
          week_start: format(currentWeek, 'yyyy-MM-dd'),
          goals: [],
          notes: '',
          daily_layout: {}
        })
      }
    } catch (error) {
      console.error('Error fetching weekly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveWeeklyPlan = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('weekly_plans')
        .upsert({
          ...weeklyPlan,
          user_id: user.id,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving weekly plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const addGoal = () => {
    if (newGoal.trim()) {
      setWeeklyPlan(prev => ({
        ...prev,
        goals: [...prev.goals, newGoal.trim()]
      }))
      setNewGoal('')
    }
  }

  const removeGoal = (index: number) => {
    setWeeklyPlan(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }))
  }

  const updateDayLayout = (dayKey: string, field: string, value: string | string[]) => {
    setWeeklyPlan(prev => ({
      ...prev,
      daily_layout: {
        ...prev.daily_layout,
        [dayKey]: {
          ...prev.daily_layout[dayKey],
          [field]: value
        }
      }
    }))
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeek(prev => direction === 'prev' ? subWeeks(prev, 1) : addWeeks(prev, 1))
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Weekly Planner</h1>
            <p className="text-gray-600">Plan your week with goals and daily focus</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="text-lg font-semibold">
              {format(currentWeek, 'MMM d')} - {format(addDays(currentWeek, 6), 'MMM d, yyyy')}
            </span>
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ChevronRight size={24} />
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveWeeklyPlan}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              <Save size={20} />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </motion.button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Left Column - Goals and Notes */}
          <div className="lg:col-span-1 space-y-6">
            {/* Weekly Goals */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <Target className="mr-2 text-mint-500" />
                Weekly Goals
              </h2>

              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  placeholder="Add a weekly goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                  className="flex-1 px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={addGoal}
                  className="px-4 py-2 bg-mint-400 text-white rounded-xl hover:bg-mint-500 transition-colors"
                >
                  <Plus size={20} />
                </motion.button>
              </div>

              <div className="space-y-2">
                {weeklyPlan.goals.map((goal, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-3 p-3 bg-white/50 rounded-xl"
                  >
                    <span className="flex-1 text-gray-800">{goal}</span>
                    <button
                      onClick={() => removeGoal(index)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Weekly Notes */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <BookOpen className="mr-2 text-peach-500" />
                Weekly Notes
              </h2>
              <textarea
                placeholder="Write your weekly thoughts, priorities, or reminders..."
                value={weeklyPlan.notes}
                onChange={(e) => setWeeklyPlan(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full h-40 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-peach-300 resize-none"
              />
            </motion.div>
          </div>

          {/* Right Column - Daily Layout */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Calendar className="mr-2 text-lavender-500" />
                Daily Layout
              </h2>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {weekDays.map((day, index) => {
                  const dayKey = format(day, 'yyyy-MM-dd')
                  const dayLayout = weeklyPlan.daily_layout[dayKey] || { focus: '', tasks: [], notes: '' }
                  const isEditing = editingDay === dayKey

                  return (
                    <motion.div
                      key={dayKey}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gradient-to-br from-white/60 to-white/40 rounded-2xl p-4 border border-white/20"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-gray-800">{dayNames[index]}</h3>
                          <p className="text-sm text-gray-600">{format(day, 'MMM d')}</p>
                        </div>
                        <button
                          onClick={() => setEditingDay(isEditing ? null : dayKey)}
                          className="p-1 hover:bg-white/50 rounded-lg transition-colors"
                        >
                          <Edit3 size={16} className="text-gray-500" />
                        </button>
                      </div>

                      {isEditing ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Daily focus..."
                            value={dayLayout.focus}
                            onChange={(e) => updateDayLayout(dayKey, 'focus', e.target.value)}
                            className="w-full px-3 py-2 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm"
                          />
                          <textarea
                            placeholder="Tasks and notes..."
                            value={dayLayout.notes}
                            onChange={(e) => updateDayLayout(dayKey, 'notes', e.target.value)}
                            className="w-full h-20 px-3 py-2 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300 text-sm resize-none"
                          />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {dayLayout.focus && (
                            <div className="bg-lavender-100 rounded-lg p-2">
                              <p className="text-sm font-medium text-lavender-800">Focus:</p>
                              <p className="text-sm text-lavender-700">{dayLayout.focus}</p>
                            </div>
                          )}
                          {dayLayout.notes && (
                            <div className="bg-mint-100 rounded-lg p-2">
                              <p className="text-sm text-mint-700">{dayLayout.notes}</p>
                            </div>
                          )}
                          {!dayLayout.focus && !dayLayout.notes && (
                            <p className="text-sm text-gray-400 italic">Click edit to add content</p>
                          )}
                        </div>
                      )}
                    </motion.div>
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

export default WeeklyPlanner