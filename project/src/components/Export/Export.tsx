import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { 
  Download, 
  FileText, 
  Calendar,
  CalendarDays,
  CalendarRange,
  CalendarX2,
  Heart,
  BookOpen,
  Lightbulb,
  Loader
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import jsPDF from 'jspdf'

const Export: React.FC = () => {
  const [loading, setLoading] = useState<string | null>(null)
  const { user } = useAuth()

  const exportOptions = [
    {
      id: 'daily',
      title: 'Daily Planner',
      description: 'Export your daily entries, todos, appointments, and wellness tracking',
      icon: Calendar,
      color: 'from-mint-400 to-mint-500'
    },
    {
      id: 'weekly',
      title: 'Weekly Planner',
      description: 'Export your weekly goals and daily layouts',
      icon: CalendarDays,
      color: 'from-lavender-400 to-lavender-500'
    },
    {
      id: 'monthly',
      title: 'Monthly Planner',
      description: 'Export your monthly goals, habits, and important dates',
      icon: CalendarRange,
      color: 'from-peach-400 to-peach-500'
    },
    {
      id: 'yearly',
      title: 'Yearly Planner',
      description: 'Export your yearly milestones, countdowns, and progress',
      icon: CalendarX2,
      color: 'from-blue-400 to-blue-500'
    },
    {
      id: 'mood',
      title: 'Mood Tracker',
      description: 'Export your mood tracking data and insights',
      icon: Heart,
      color: 'from-red-400 to-pink-500'
    },
    {
      id: 'diary',
      title: 'Diary Entries',
      description: 'Export your personal diary entries and reflections',
      icon: BookOpen,
      color: 'from-purple-400 to-purple-500'
    },
    {
      id: 'reflections',
      title: 'Reflections',
      description: 'Export your reflection responses and insights',
      icon: Lightbulb,
      color: 'from-yellow-400 to-orange-500'
    }
  ]

  const exportDailyEntries = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (error) throw error

      const pdf = new jsPDF()
      pdf.setFontSize(20)
      pdf.text('Daily Planner Export', 20, 30)
      pdf.setFontSize(12)
      pdf.text(`Generated on ${format(new Date(), 'MMMM d, yyyy')}`, 20, 40)

      let yPosition = 60

      data?.forEach((entry, index) => {
        if (yPosition > 250) {
          pdf.addPage()
          yPosition = 30
        }

        pdf.setFontSize(14)
        pdf.text(`${format(new Date(entry.date), 'EEEE, MMMM d, yyyy')}`, 20, yPosition)
        yPosition += 10

        if (entry.mood) {
          pdf.setFontSize(10)
          pdf.text(`Mood: ${entry.mood}/5`, 20, yPosition)
          yPosition += 8
        }

        if (entry.todos && entry.todos.length > 0) {
          pdf.text('Todos:', 20, yPosition)
          yPosition += 6
          entry.todos.forEach((todo: any) => {
            pdf.text(`• ${todo.text} ${todo.completed ? '✓' : '○'}`, 25, yPosition)
            yPosition += 6
          })
        }

        if (entry.notes) {
          pdf.text('Notes:', 20, yPosition)
          yPosition += 6
          const lines = pdf.splitTextToSize(entry.notes, 170)
          pdf.text(lines, 25, yPosition)
          yPosition += lines.length * 6
        }

        yPosition += 10
      })

      pdf.save(`daily-planner-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    } catch (error) {
      console.error('Error exporting daily entries:', error)
    }
  }

  const exportMoodData = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .select('date, mood')
        .eq('user_id', user.id)
        .not('mood', 'is', null)
        .order('date', { ascending: false })

      if (error) throw error

      const pdf = new jsPDF()
      pdf.setFontSize(20)
      pdf.text('Mood Tracker Export', 20, 30)
      pdf.setFontSize(12)
      pdf.text(`Generated on ${format(new Date(), 'MMMM d, yyyy')}`, 20, 40)

      if (data && data.length > 0) {
        const avgMood = (data.reduce((sum, entry) => sum + entry.mood, 0) / data.length).toFixed(1)
        pdf.text(`Average Mood: ${avgMood}/5`, 20, 60)

        let yPosition = 80
        pdf.setFontSize(14)
        pdf.text('Mood History:', 20, yPosition)
        yPosition += 15

        pdf.setFontSize(10)
        data.forEach((entry) => {
          if (yPosition > 270) {
            pdf.addPage()
            yPosition = 30
          }
          const moodEmojis = ['😢', '😟', '😐', '😊', '😍']
          pdf.text(`${format(new Date(entry.date), 'MMM d, yyyy')}: ${entry.mood}/5 ${moodEmojis[entry.mood - 1]}`, 20, yPosition)
          yPosition += 8
        })
      }

      pdf.save(`mood-tracker-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    } catch (error) {
      console.error('Error exporting mood data:', error)
    }
  }

  const exportDiaryEntries = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (error) throw error

      const pdf = new jsPDF()
      pdf.setFontSize(20)
      pdf.text('Diary Export', 20, 30)
      pdf.setFontSize(12)
      pdf.text(`Generated on ${format(new Date(), 'MMMM d, yyyy')}`, 20, 40)

      let yPosition = 60

      data?.forEach((entry) => {
        if (yPosition > 200) {
          pdf.addPage()
          yPosition = 30
        }

        pdf.setFontSize(16)
        pdf.text(entry.title, 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.text(format(new Date(entry.date), 'EEEE, MMMM d, yyyy'), 20, yPosition)
        yPosition += 15

        if (entry.content) {
          pdf.setFontSize(10)
          const lines = pdf.splitTextToSize(entry.content, 170)
          pdf.text(lines, 20, yPosition)
          yPosition += lines.length * 6 + 10
        }

        if (entry.feeling_tags && entry.feeling_tags.length > 0) {
          pdf.text(`Feelings: ${entry.feeling_tags.join(', ')}`, 20, yPosition)
          yPosition += 15
        }

        yPosition += 10
      })

      pdf.save(`diary-entries-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    } catch (error) {
      console.error('Error exporting diary entries:', error)
    }
  }

  const exportReflections = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('reflections')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      const pdf = new jsPDF()
      pdf.setFontSize(20)
      pdf.text('Reflections Export', 20, 30)
      pdf.setFontSize(12)
      pdf.text(`Generated on ${format(new Date(), 'MMMM d, yyyy')}`, 20, 40)

      let yPosition = 60

      data?.forEach((reflection) => {
        if (yPosition > 200) {
          pdf.addPage()
          yPosition = 30
        }

        pdf.setFontSize(16)
        pdf.text(`${reflection.type.charAt(0).toUpperCase() + reflection.type.slice(1)} Reflection`, 20, yPosition)
        yPosition += 10

        pdf.setFontSize(10)
        pdf.text(`Period: ${reflection.period}`, 20, yPosition)
        yPosition += 15

        reflection.prompts.forEach((prompt: string, index: number) => {
          if (yPosition > 250) {
            pdf.addPage()
            yPosition = 30
          }

          pdf.setFontSize(10)
          pdf.text(`Q${index + 1}: ${prompt}`, 20, yPosition)
          yPosition += 8

          const response = reflection.responses[index] || 'No response'
          const lines = pdf.splitTextToSize(`A: ${response}`, 170)
          pdf.text(lines, 20, yPosition)
          yPosition += lines.length * 6 + 8
        })

        yPosition += 10
      })

      pdf.save(`reflections-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    } catch (error) {
      console.error('Error exporting reflections:', error)
    }
  }

  const handleExport = async (type: string) => {
    setLoading(type)
    
    try {
      switch (type) {
        case 'daily':
          await exportDailyEntries()
          break
        case 'mood':
          await exportMoodData()
          break
        case 'diary':
          await exportDiaryEntries()
          break
        case 'reflections':
          await exportReflections()
          break
        default:
          // For other types, show a placeholder message
          const pdf = new jsPDF()
          pdf.setFontSize(20)
          pdf.text(`${type.charAt(0).toUpperCase() + type.slice(1)} Export`, 20, 30)
          pdf.setFontSize(12)
          pdf.text('This export feature is coming soon!', 20, 50)
          pdf.save(`${type}-export-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
      }
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setLoading(null)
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Export Data</h1>
          <p className="text-gray-600">Download your Daily Hue data as PDF files</p>
        </div>

        {/* Export Options */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exportOptions.map((option) => {
            const Icon = option.icon
            const isLoading = loading === option.id

            return (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${option.color} rounded-2xl flex items-center justify-center mb-4`}>
                  <Icon className="text-white" size={28} />
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-2">{option.title}</h3>
                <p className="text-gray-600 text-sm mb-6">{option.description}</p>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleExport(option.id)}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 bg-gradient-to-r ${option.color} text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2`}
                >
                  {isLoading ? (
                    <>
                      <Loader className="animate-spin" size={20} />
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download size={20} />
                      <span>Export PDF</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            )
          })}
        </div>

        {/* Export Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-gradient-to-r from-mint-100 to-lavender-100 rounded-3xl p-6 shadow-lg"
        >
          <div className="flex items-start space-x-4">
            <FileText className="text-mint-600 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">About Your Exports</h3>
              <div className="text-gray-700 space-y-2">
                <p>• All exports are generated as PDF files for easy viewing and sharing</p>
                <p>• Your data remains private and secure - exports are generated locally</p>
                <p>• PDF files include your personal data formatted for readability</p>
                <p>• Use exports for backup, printing, or sharing with healthcare providers</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Export All */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={async () => {
              setLoading('all')
              for (const option of ['daily', 'mood', 'diary', 'reflections']) {
                await handleExport(option)
                // Small delay between exports
                await new Promise(resolve => setTimeout(resolve, 1000))
              }
              setLoading(null)
            }}
            disabled={loading !== null}
            className="px-8 py-4 bg-gradient-to-r from-mint-400 via-lavender-400 to-peach-400 text-white rounded-2xl font-semibold text-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center space-x-3 mx-auto"
          >
            {loading === 'all' ? (
              <>
                <Loader className="animate-spin" size={24} />
                <span>Exporting All Data...</span>
              </>
            ) : (
              <>
                <Download size={24} />
                <span>Export All Data</span>
              </>
            )}
          </motion.button>
          <p className="text-gray-600 text-sm mt-3">
            Export all your Daily Hue data at once (multiple PDF files)
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Export