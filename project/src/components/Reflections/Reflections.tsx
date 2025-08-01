import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, startOfWeek, startOfMonth, startOfYear } from 'date-fns'
import { 
  Lightbulb, 
  Calendar,
  CalendarDays,
  CalendarRange,
  CalendarX2,
  Save,
  ChevronRight
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface Reflection {
  id?: string
  type: 'daily' | 'weekly' | 'monthly' | 'yearly'
  period: string
  prompts: string[]
  responses: string[]
}

const Reflections: React.FC = () => {
  const [selectedType, setSelectedType] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily')
  const [reflection, setReflection] = useState<Reflection | null>(null)
  const [loading, setLoading] = useState(false)

  const { user } = useAuth()

  const reflectionTypes = [
    { 
      type: 'daily' as const, 
      label: 'Daily', 
      icon: Calendar, 
      color: 'from-mint-400 to-mint-500',
      period: format(new Date(), 'yyyy-MM-dd')
    },
    { 
      type: 'weekly' as const, 
      label: 'Weekly', 
      icon: CalendarDays, 
      color: 'from-lavender-400 to-lavender-500',
      period: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
    },
    { 
      type: 'monthly' as const, 
      label: 'Monthly', 
      icon: CalendarRange, 
      color: 'from-peach-400 to-peach-500',
      period: format(startOfMonth(new Date()), 'yyyy-MM')
    },
    { 
      type: 'yearly' as const, 
      label: 'Yearly', 
      icon: CalendarX2, 
      color: 'from-blue-400 to-blue-500',
      period: format(startOfYear(new Date()), 'yyyy')
    }
  ]

  const prompts = {
    daily: [
      "What am I most grateful for today?",
      "What was the highlight of my day?",
      "What challenged me today and how did I handle it?",
      "What did I learn about myself today?",
      "How can I make tomorrow even better?"
    ],
    weekly: [
      "What were my biggest accomplishments this week?",
      "What patterns did I notice in my behavior or emotions?",
      "What relationships did I nurture this week?",
      "What habits served me well, and which ones didn't?",
      "What do I want to focus on next week?"
    ],
    monthly: [
      "What progress did I make toward my goals this month?",
      "What new skills or knowledge did I acquire?",
      "What relationships or connections did I strengthen?",
      "What challenges did I overcome and what did they teach me?",
      "How do I want to grow in the coming month?"
    ],
    yearly: [
      "What were the most significant events and experiences this year?",
      "How have I grown and changed as a person?",
      "What goals did I achieve and what goals do I want to carry forward?",
      "What relationships and experiences brought me the most joy?",
      "What do I want to focus on in the coming year?"
    ]
  }

  useEffect(() => {
    if (user) {
      fetchReflection()
    }
  }, [selectedType, user])

  const fetchReflection = async () => {
    if (!user) return

    const currentType = reflectionTypes.find(t => t.type === selectedType)
    if (!currentType) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('reflections')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', selectedType)
        .eq('period', currentType.period)
        .single()

      if (data) {
        setReflection(data)
      } else {
        setReflection({
          type: selectedType,
          period: currentType.period,
          prompts: prompts[selectedType],
          responses: new Array(prompts[selectedType].length).fill('')
        })
      }
    } catch (error) {
      console.error('Error fetching reflection:', error)
      setReflection({
        type: selectedType,
        period: currentType.period,
        prompts: prompts[selectedType],
        responses: new Array(prompts[selectedType].length).fill('')
      })
    } finally {
      setLoading(false)
    }
  }

  const saveReflection = async () => {
    if (!user || !reflection) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('reflections')
        .upsert({
          ...reflection,
          user_id: user.id,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving reflection:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateResponse = (index: number, value: string) => {
    if (!reflection) return

    setReflection(prev => prev ? {
      ...prev,
      responses: prev.responses.map((response, i) => i === index ? value : response)
    } : null)
  }

  const getPeriodLabel = (type: string, period: string) => {
    switch (type) {
      case 'daily':
        return format(new Date(period), 'EEEE, MMMM d, yyyy')
      case 'weekly':
        return `Week of ${format(new Date(period), 'MMMM d, yyyy')}`
      case 'monthly':
        return format(new Date(period + '-01'), 'MMMM yyyy')
      case 'yearly':
        return period
      default:
        return period
    }
  }

  const getCompletionPercentage = () => {
    if (!reflection) return 0
    const completed = reflection.responses.filter(response => response.trim().length > 0).length
    return Math.round((completed / reflection.responses.length) * 100)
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Reflections</h1>
            <p className="text-gray-600">Take time to reflect and grow</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={saveReflection}
            disabled={loading}
            className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2 mt-4 md:mt-0"
          >
            <Save size={20} />
            <span>{loading ? 'Saving...' : 'Save Reflection'}</span>
          </motion.button>
        </div>

        {/* Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg mb-8"
        >
          <div className="grid md:grid-cols-4 gap-4">
            {reflectionTypes.map((type) => {
              const Icon = type.icon
              return (
                <motion.button
                  key={type.type}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedType(type.type)}
                  className={`p-4 rounded-2xl transition-all duration-200 ${
                    selectedType === type.type
                      ? `bg-gradient-to-r ${type.color} text-white shadow-lg`
                      : 'bg-white/50 text-gray-600 hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-semibold">{type.label}</div>
                  <div className="text-sm opacity-80">
                    {type.type === 'daily' && 'Daily insights'}
                    {type.type === 'weekly' && 'Weekly review'}
                    {type.type === 'monthly' && 'Monthly progress'}
                    {type.type === 'yearly' && 'Annual reflection'}
                  </div>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Reflection Content */}
        {reflection && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Lightbulb className="mr-2 text-yellow-500" />
                  {reflectionTypes.find(t => t.type === selectedType)?.label} Reflection
                </h2>
                <p className="text-gray-600">{getPeriodLabel(reflection.type, reflection.period)}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-mint-600">{getCompletionPercentage()}%</div>
                <div className="text-sm text-gray-600">Complete</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8 bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-mint-400 to-lavender-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${getCompletionPercentage()}%` }}
              />
            </div>

            {/* Reflection Prompts */}
            <div className="space-y-6">
              {reflection.prompts.map((prompt, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-r from-white/60 to-white/40 rounded-2xl p-6"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-mint-400 to-lavender-400 rounded-full flex items-center justify-center text-white font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                        {prompt}
                        <ChevronRight className="ml-2 text-gray-400" size={20} />
                      </h3>
                      <textarea
                        placeholder="Take your time to reflect and write your thoughts..."
                        value={reflection.responses[index] || ''}
                        onChange={(e) => updateResponse(index, e.target.value)}
                        className="w-full h-32 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300 resize-none"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Completion Message */}
            {getCompletionPercentage() === 100 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8 bg-gradient-to-r from-green-100 to-mint-100 rounded-2xl p-6 text-center"
              >
                <div className="text-4xl mb-2">🎉</div>
                <h3 className="text-xl font-bold text-green-800 mb-2">Reflection Complete!</h3>
                <p className="text-green-700">
                  Great job taking time to reflect. Your insights will help you grow and improve.
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export default Reflections