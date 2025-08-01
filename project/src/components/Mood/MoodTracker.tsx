import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, isSameMonth } from 'date-fns'
import { 
  Heart, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  Calendar,
  BarChart3
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface MoodEntry {
  date: string
  mood: number
}

const MoodTracker: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedMood, setSelectedMood] = useState(3)
  const [loading, setLoading] = useState(false)

  const { user } = useAuth()

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const moodEmojis = ['😢', '😟', '😐', '😊', '😍']
  const moodLabels = ['Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy']
  const moodColors = ['bg-red-200', 'bg-orange-200', 'bg-yellow-200', 'bg-green-200', 'bg-blue-200']

  useEffect(() => {
    if (user) {
      fetchMoodEntries()
    }
  }, [currentMonth, user])

  const fetchMoodEntries = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .select('date, mood')
        .eq('user_id', user.id)
        .gte('date', format(monthStart, 'yyyy-MM-dd'))
        .lte('date', format(monthEnd, 'yyyy-MM-dd'))
        .not('mood', 'is', null)

      if (error) throw error
      setMoodEntries(data || [])
    } catch (error) {
      console.error('Error fetching mood entries:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveMoodEntry = async (date: Date, mood: number) => {
    if (!user) return

    setLoading(true)
    try {
      const dateStr = format(date, 'yyyy-MM-dd')
      const { error } = await supabase
        .from('daily_entries')
        .upsert({
          user_id: user.id,
          date: dateStr,
          mood: mood,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
      
      // Update local state
      setMoodEntries(prev => {
        const existing = prev.find(entry => entry.date === dateStr)
        if (existing) {
          return prev.map(entry => 
            entry.date === dateStr ? { ...entry, mood } : entry
          )
        } else {
          return [...prev, { date: dateStr, mood }]
        }
      })
    } catch (error) {
      console.error('Error saving mood entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMoodForDate = (date: Date) => {
    const entry = moodEntries.find(entry => 
      isSameDay(new Date(entry.date), date)
    )
    return entry?.mood
  }

  const getAverageMood = () => {
    if (moodEntries.length === 0) return 0
    const sum = moodEntries.reduce((acc, entry) => acc + entry.mood, 0)
    return (sum / moodEntries.length).toFixed(1)
  }

  const getMoodDistribution = () => {
    const distribution = [0, 0, 0, 0, 0]
    moodEntries.forEach(entry => {
      distribution[entry.mood - 1]++
    })
    return distribution
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1))
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
    const existingMood = getMoodForDate(date)
    setSelectedMood(existingMood || 3)
  }

  const handleMoodSave = () => {
    if (selectedDate) {
      saveMoodEntry(selectedDate, selectedMood)
      setSelectedDate(null)
    }
  }

  return (
    <div className="ml-0 md:ml-64 min-h-screen bg-gradient-to-br from-mint-50 via-lavender-50 to-peach-50 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Mood Tracker</h1>
            <p className="text-gray-600">Track your daily emotions and patterns</p>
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
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Left Column - Stats */}
          <div className="lg:col-span-1 space-y-6">
            {/* Average Mood */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg text-center"
            >
              <Heart className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Average Mood</h2>
              <div className="text-4xl font-bold text-red-500 mb-2">{getAverageMood()}</div>
              <div className="text-sm text-gray-600">out of 5.0</div>
            </motion.div>

            {/* Mood Distribution */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <BarChart3 className="mr-2 text-lavender-500" size={20} />
                Distribution
              </h2>
              <div className="space-y-3">
                {getMoodDistribution().map((count, index) => {
                  const percentage = moodEntries.length > 0 ? (count / moodEntries.length) * 100 : 0
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <span className="text-2xl">{moodEmojis[index]}</span>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{moodLabels[index]}</span>
                          <span className="text-gray-500">{count}</span>
                        </div>
                        <div className="bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${moodColors[index]}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>

            {/* Monthly Stats */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <TrendingUp className="mr-2 text-mint-500" size={20} />
                This Month
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Days tracked:</span>
                  <span className="font-semibold">{moodEntries.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Best day:</span>
                  <span className="text-2xl">{moodEmojis[4]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Completion:</span>
                  <span className="font-semibold">
                    {Math.round((moodEntries.length / monthDays.length) * 100)}%
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Calendar */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Calendar className="mr-2 text-peach-500" />
                Mood Calendar
              </h2>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-gray-500 p-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {/* Empty cells for days before month start */}
                {Array.from({ length: monthStart.getDay() }, (_, i) => (
                  <div key={`empty-${i}`} className="h-12" />
                ))}

                {/* Month days */}
                {monthDays.map((day) => {
                  const mood = getMoodForDate(day)
                  const isToday = isSameDay(day, new Date())
                  const isCurrentMonth = isSameMonth(day, currentMonth)

                  return (
                    <motion.button
                      key={format(day, 'yyyy-MM-dd')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDateClick(day)}
                      className={`h-12 rounded-xl text-sm font-medium transition-all duration-200 ${
                        !isCurrentMonth
                          ? 'text-gray-300 cursor-not-allowed'
                          : isToday
                          ? 'bg-gradient-to-r from-mint-400 to-lavender-400 text-white shadow-lg'
                          : mood
                          ? `${moodColors[mood - 1]} text-gray-800 hover:shadow-md`
                          : 'bg-white/50 text-gray-600 hover:bg-white/80'
                      }`}
                      disabled={!isCurrentMonth}
                    >
                      <div className="flex flex-col items-center justify-center h-full">
                        <span className="text-xs">{format(day, 'd')}</span>
                        {mood && (
                          <span className="text-lg leading-none">{moodEmojis[mood - 1]}</span>
                        )}
                      </div>
                    </motion.button>
                  )
                })}
              </div>

              {/* Mood Legend */}
              <div className="flex justify-center space-x-4 mt-6 p-4 bg-gradient-to-r from-white/60 to-white/40 rounded-2xl">
                {moodEmojis.map((emoji, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl mb-1">{emoji}</div>
                    <div className="text-xs text-gray-600">{index + 1}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Mood Entry Modal */}
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedDate(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                How are you feeling?
              </h3>
              <p className="text-gray-600 text-center mb-6">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </p>

              <div className="text-center mb-6">
                <div className="text-6xl mb-4">{moodEmojis[selectedMood - 1]}</div>
                <div className="text-xl font-semibold text-gray-700">
                  {moodLabels[selectedMood - 1]}
                </div>
              </div>

              <input
                type="range"
                min="1"
                max="5"
                value={selectedMood}
                onChange={(e) => setSelectedMood(parseInt(e.target.value))}
                className="w-full mb-6"
              />

              <div className="flex space-x-3">
                <button
                  onClick={() => setSelectedDate(null)}
                  className="flex-1 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleMoodSave}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Mood'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export default MoodTracker