import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { Calendar, ChevronLeft, ChevronRight, Heart, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface MoodEntry {
  date: string
  mood: number
}

const Dashboard: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const quotes = [
    "Every day is a new beginning. Take a deep breath and start again.",
    "The only way to do great work is to love what you do.",
    "Believe you can and you're halfway there.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The future belongs to those who believe in the beauty of their dreams."
  ]

  const todayQuote = quotes[new Date().getDate() % quotes.length]

  useEffect(() => {
    fetchMoodEntries()
  }, [user])

  const fetchMoodEntries = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .select('date, mood')
        .eq('user_id', user.id)
        .not('mood', 'is', null)
        .order('date', { ascending: false })
        .limit(7)

      if (error) throw error
      setMoodEntries(data || [])
    } catch (error) {
      console.error('Error fetching mood entries:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMoodEmoji = (mood: number) => {
    const emojis = ['😢', '😟', '😐', '😊', '😍']
    return emojis[mood - 1] || '😐'
  }

  const getMoodColor = (mood: number) => {
    const colors = ['bg-red-200', 'bg-orange-200', 'bg-yellow-200', 'bg-green-200', 'bg-blue-200']
    return colors[mood - 1] || 'bg-gray-200'
  }

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const plannerCards = [
    {
      title: 'Daily Planner',
      description: 'Plan your day with todos, appointments, and wellness tracking',
      path: '/daily',
      color: 'from-mint-400 to-mint-500',
      icon: Calendar
    },
    {
      title: 'Weekly Planner',
      description: 'Set weekly goals and organize your schedule',
      path: '/weekly',
      color: 'from-lavender-400 to-lavender-500',
      icon: Calendar
    },
    {
      title: 'Monthly Planner',
      description: 'Track habits and plan important monthly events',
      path: '/monthly',
      color: 'from-peach-400 to-peach-500',
      icon: Calendar
    },
    {
      title: 'Yearly Planner',
      description: 'Set annual milestones and track your progress',
      path: '/yearly',
      color: 'from-blue-400 to-blue-500',
      icon: Calendar
    }
  ]

  return (
    <div className="ml-0 md:ml-64 min-h-screen bg-gradient-to-br from-mint-50 via-lavender-50 to-peach-50 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-gray-600 text-lg">
            {format(new Date(), 'EEEE, MMMM do, yyyy')}
          </p>
        </div>

        {/* Quote of the day */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-mint-100 to-lavender-100 rounded-3xl p-6 mb-8 text-center shadow-lg"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Quote of the Day</h2>
          <p className="text-gray-600 italic text-lg">"{todayQuote}"</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar Widget */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">This Week</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentDate(addDays(currentDate, -7))}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="text-lg font-medium">
                    {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
                  </span>
                  <button
                    onClick={() => setCurrentDate(addDays(currentDate, 7))}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => {
                  const isToday = isSameDay(day, new Date())
                  const moodEntry = moodEntries.find(entry => 
                    isSameDay(new Date(entry.date), day)
                  )

                  return (
                    <Link
                      key={index}
                      to={`/daily?date=${format(day, 'yyyy-MM-dd')}`}
                      className={`p-4 rounded-2xl text-center transition-all duration-200 hover:scale-105 ${
                        isToday 
                          ? 'bg-gradient-to-r from-mint-400 to-lavender-400 text-white shadow-lg' 
                          : 'bg-white/50 hover:bg-white/80'
                      }`}
                    >
                      <div className="text-sm font-medium mb-1">
                        {format(day, 'EEE')}
                      </div>
                      <div className={`text-2xl font-bold mb-2 ${isToday ? 'text-white' : 'text-gray-800'}`}>
                        {format(day, 'd')}
                      </div>
                      {moodEntry && (
                        <div className="text-2xl">
                          {getMoodEmoji(moodEntry.mood)}
                        </div>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          </motion.div>

          {/* Mood Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Mood Tracker</h3>
                <Link
                  to="/mood"
                  className="text-mint-600 hover:text-mint-700 font-medium"
                >
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="text-center text-gray-500">Loading...</div>
              ) : moodEntries.length > 0 ? (
                <div className="space-y-3">
                  {moodEntries.slice(0, 5).map((entry, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {format(new Date(entry.date), 'MMM d')}
                      </span>
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full ${getMoodColor(entry.mood)}`} />
                        <span className="text-lg">{getMoodEmoji(entry.mood)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  No mood entries yet
                </div>
              )}

              <Link
                to="/daily"
                className="block w-full mt-4 bg-gradient-to-r from-mint-400 to-lavender-400 text-white text-center py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
              >
                Add Today's Mood
              </Link>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  to="/diary"
                  className="flex items-center space-x-3 p-3 bg-peach-100 rounded-xl hover:bg-peach-200 transition-colors"
                >
                  <Plus size={20} className="text-peach-600" />
                  <span className="font-medium text-peach-700">Write in Diary</span>
                </Link>
                <Link
                  to="/reflections"
                  className="flex items-center space-x-3 p-3 bg-lavender-100 rounded-xl hover:bg-lavender-200 transition-colors"
                >
                  <Plus size={20} className="text-lavender-600" />
                  <span className="font-medium text-lavender-700">Daily Reflection</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Planner Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8"
        >
          {plannerCards.map((card, index) => {
            const Icon = card.icon
            return (
              <Link
                key={index}
                to={card.path}
                className="group"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${card.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{card.title}</h3>
                  <p className="text-gray-600 text-sm">{card.description}</p>
                </motion.div>
              </Link>
            )
          })}
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Dashboard