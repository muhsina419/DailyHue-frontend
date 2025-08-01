import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format, parseISO } from 'date-fns'
import { 
  Calendar, 
  Plus, 
  X, 
  Check, 
  Clock, 
  Heart, 
  BookOpen, 
  Dumbbell, 
  Coffee, 
  Droplets,
  DollarSign,
  Save
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface Todo {
  id: string
  text: string
  completed: boolean
}

interface Appointment {
  id: string
  time: string
  title: string
  description: string
}

interface DailyEntry {
  id?: string
  date: string
  todos: Todo[]
  notes: string
  appointments: Appointment[]
  mood: number
  gratitude: string
  workout: string
  meals: string
  water_intake: number
  finance_notes: string
}

const DailyPlanner: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [entry, setEntry] = useState<DailyEntry>({
    date: selectedDate,
    todos: [],
    notes: '',
    appointments: [],
    mood: 3,
    gratitude: '',
    workout: '',
    meals: '',
    water_intake: 0,
    finance_notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [newTodo, setNewTodo] = useState('')
  const [newAppointment, setNewAppointment] = useState({ time: '', title: '', description: '' })
  const [showAppointmentForm, setShowAppointmentForm] = useState(false)

  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchDailyEntry()
    }
  }, [selectedDate, user])

  const fetchDailyEntry = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('daily_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', selectedDate)
        .single()

      if (data) {
        setEntry(data)
      } else {
        setEntry({
          date: selectedDate,
          todos: [],
          notes: '',
          appointments: [],
          mood: 3,
          gratitude: '',
          workout: '',
          meals: '',
          water_intake: 0,
          finance_notes: ''
        })
      }
    } catch (error) {
      console.error('Error fetching daily entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveDailyEntry = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('daily_entries')
        .upsert({
          ...entry,
          user_id: user.id,
          updated_at: new Date().toISOString()
        })

      if (error) throw error
    } catch (error) {
      console.error('Error saving daily entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem: Todo = {
        id: Date.now().toString(),
        text: newTodo.trim(),
        completed: false
      }
      setEntry(prev => ({
        ...prev,
        todos: [...prev.todos, newTodoItem]
      }))
      setNewTodo('')
    }
  }

  const toggleTodo = (id: string) => {
    setEntry(prev => ({
      ...prev,
      todos: prev.todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    }))
  }

  const deleteTodo = (id: string) => {
    setEntry(prev => ({
      ...prev,
      todos: prev.todos.filter(todo => todo.id !== id)
    }))
  }

  const addAppointment = () => {
    if (newAppointment.time && newAppointment.title) {
      const appointment: Appointment = {
        id: Date.now().toString(),
        ...newAppointment
      }
      setEntry(prev => ({
        ...prev,
        appointments: [...prev.appointments, appointment]
      }))
      setNewAppointment({ time: '', title: '', description: '' })
      setShowAppointmentForm(false)
    }
  }

  const deleteAppointment = (id: string) => {
    setEntry(prev => ({
      ...prev,
      appointments: prev.appointments.filter(apt => apt.id !== id)
    }))
  }

  const moodEmojis = ['😢', '😟', '😐', '😊', '😍']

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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Daily Planner</h1>
            <p className="text-gray-600">Plan and track your daily activities</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 bg-white/70 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveDailyEntry}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              <Save size={20} />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </motion.button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Todos and Appointments */}
          <div className="lg:col-span-2 space-y-6">
            {/* Todos */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <Check className="mr-2 text-mint-500" />
                To-Do List
              </h2>

              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  placeholder="Add a new task..."
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                  className="flex-1 px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={addTodo}
                  className="px-4 py-2 bg-mint-400 text-white rounded-xl hover:bg-mint-500 transition-colors"
                >
                  <Plus size={20} />
                </motion.button>
              </div>

              <div className="space-y-2">
                {entry.todos.map((todo) => (
                  <motion.div
                    key={todo.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-center space-x-3 p-3 rounded-xl ${
                      todo.completed ? 'bg-green-50' : 'bg-white/50'
                    }`}
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        todo.completed
                          ? 'bg-green-400 border-green-400 text-white'
                          : 'border-gray-300 hover:border-mint-400'
                      }`}
                    >
                      {todo.completed && <Check size={14} />}
                    </button>
                    <span className={`flex-1 ${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                      {todo.text}
                    </span>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Appointments */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Clock className="mr-2 text-lavender-500" />
                  Appointments
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAppointmentForm(!showAppointmentForm)}
                  className="px-4 py-2 bg-lavender-400 text-white rounded-xl hover:bg-lavender-500 transition-colors flex items-center space-x-2"
                >
                  <Plus size={16} />
                  <span>Add</span>
                </motion.button>
              </div>

              {showAppointmentForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-lavender-50 rounded-xl p-4 mb-4 space-y-3"
                >
                  <div className="flex space-x-3">
                    <input
                      type="time"
                      value={newAppointment.time}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                      className="px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300"
                    />
                    <input
                      type="text"
                      placeholder="Appointment title"
                      value={newAppointment.title}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, title: e.target.value }))}
                      className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Description (optional)"
                    value={newAppointment.description}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-lavender-300"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setShowAppointmentForm(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addAppointment}
                      className="px-4 py-2 bg-lavender-400 text-white rounded-lg hover:bg-lavender-500 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </motion.div>
              )}

              <div className="space-y-3">
                {entry.appointments.map((appointment) => (
                  <motion.div
                    key={appointment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start space-x-3 p-3 bg-white/50 rounded-xl"
                  >
                    <div className="text-lavender-600 font-semibold text-sm">
                      {appointment.time}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">{appointment.title}</div>
                      {appointment.description && (
                        <div className="text-gray-600 text-sm">{appointment.description}</div>
                      )}
                    </div>
                    <button
                      onClick={() => deleteAppointment(appointment.id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Notes */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <BookOpen className="mr-2 text-peach-500" />
                Notes
              </h2>
              <textarea
                placeholder="Write your thoughts, ideas, or reminders here..."
                value={entry.notes}
                onChange={(e) => setEntry(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full h-32 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-peach-300 resize-none"
              />
            </motion.div>
          </div>

          {/* Right Column - Wellness Tracking */}
          <div className="space-y-6">
            {/* Mood Tracker */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <Heart className="mr-2 text-red-500" />
                Mood
              </h2>
              <div className="text-center mb-4">
                <div className="text-4xl mb-2">{moodEmojis[entry.mood - 1]}</div>
                <div className="text-lg font-semibold text-gray-700">
                  {['Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy'][entry.mood - 1]}
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={entry.mood}
                onChange={(e) => setEntry(prev => ({ ...prev, mood: parseInt(e.target.value) }))}
                className="w-full"
              />
            </motion.div>

            {/* Gratitude */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4">Gratitude</h2>
              <textarea
                placeholder="What are you grateful for today?"
                value={entry.gratitude}
                onChange={(e) => setEntry(prev => ({ ...prev, gratitude: e.target.value }))}
                className="w-full h-24 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300 resize-none"
              />
            </motion.div>

            {/* Workout */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Dumbbell className="mr-2 text-orange-500" size={20} />
                Workout
              </h2>
              <textarea
                placeholder="What exercise did you do today?"
                value={entry.workout}
                onChange={(e) => setEntry(prev => ({ ...prev, workout: e.target.value }))}
                className="w-full h-20 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-300 resize-none"
              />
            </motion.div>

            {/* Meals */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Coffee className="mr-2 text-yellow-500" size={20} />
                Meals
              </h2>
              <textarea
                placeholder="What did you eat today?"
                value={entry.meals}
                onChange={(e) => setEntry(prev => ({ ...prev, meals: e.target.value }))}
                className="w-full h-20 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-300 resize-none"
              />
            </motion.div>

            {/* Water Intake */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Droplets className="mr-2 text-blue-500" size={20} />
                Water Intake
              </h2>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={entry.water_intake}
                  onChange={(e) => setEntry(prev => ({ ...prev, water_intake: parseInt(e.target.value) || 0 }))}
                  className="w-20 px-3 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-300 text-center"
                />
                <span className="text-gray-600">glasses</span>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                Goal: 8 glasses per day
              </div>
            </motion.div>

            {/* Finance Notes */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <DollarSign className="mr-2 text-green-500" size={20} />
                Finance Notes
              </h2>
              <textarea
                placeholder="Track expenses, income, or financial thoughts..."
                value={entry.finance_notes}
                onChange={(e) => setEntry(prev => ({ ...prev, finance_notes: e.target.value }))}
                className="w-full h-20 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-300 resize-none"
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default DailyPlanner