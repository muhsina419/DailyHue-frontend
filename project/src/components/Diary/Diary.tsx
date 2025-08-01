import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import { 
  BookOpen, 
  Plus, 
  Search, 
  Calendar,
  Heart,
  Image as ImageIcon,
  Edit3,
  Trash2,
  Save,
  X
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

interface DiaryEntry {
  id: string
  date: string
  title: string
  content: string
  images: string[]
  feeling_tags: string[]
  created_at: string
  updated_at: string
}

const Diary: React.FC = () => {
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [newEntry, setNewEntry] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    title: '',
    content: '',
    feeling_tags: [] as string[]
  })

  const { user } = useAuth()

  const feelingTags = [
    'Happy', 'Sad', 'Excited', 'Anxious', 'Grateful', 'Frustrated',
    'Peaceful', 'Energetic', 'Tired', 'Hopeful', 'Confused', 'Proud',
    'Lonely', 'Content', 'Stressed', 'Inspired', 'Angry', 'Calm'
  ]

  const tagColors = [
    'bg-pink-100 text-pink-700', 'bg-blue-100 text-blue-700', 'bg-green-100 text-green-700',
    'bg-yellow-100 text-yellow-700', 'bg-purple-100 text-purple-700', 'bg-red-100 text-red-700',
    'bg-indigo-100 text-indigo-700', 'bg-orange-100 text-orange-700', 'bg-teal-100 text-teal-700'
  ]

  useEffect(() => {
    if (user) {
      fetchEntries()
    }
  }, [user])

  const fetchEntries = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false })

      if (error) throw error
      setEntries(data || [])
    } catch (error) {
      console.error('Error fetching diary entries:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveEntry = async (entry: Partial<DiaryEntry>) => {
    if (!user) return

    setLoading(true)
    try {
      if (entry.id) {
        // Update existing entry
        const { error } = await supabase
          .from('diary_entries')
          .update({
            ...entry,
            updated_at: new Date().toISOString()
          })
          .eq('id', entry.id)

        if (error) throw error
      } else {
        // Create new entry
        const { data, error } = await supabase
          .from('diary_entries')
          .insert({
            ...entry,
            user_id: user.id,
            images: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single()

        if (error) throw error
        setEntries(prev => [data, ...prev])
      }

      fetchEntries()
      setIsCreating(false)
      setIsEditing(false)
      setSelectedEntry(null)
      setNewEntry({
        date: format(new Date(), 'yyyy-MM-dd'),
        title: '',
        content: '',
        feeling_tags: []
      })
    } catch (error) {
      console.error('Error saving diary entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteEntry = async (id: string) => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('diary_entries')
        .delete()
        .eq('id', id)

      if (error) throw error
      setEntries(prev => prev.filter(entry => entry.id !== id))
      setSelectedEntry(null)
    } catch (error) {
      console.error('Error deleting diary entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFeelingTag = (tag: string, isNewEntry = false) => {
    if (isNewEntry) {
      setNewEntry(prev => ({
        ...prev,
        feeling_tags: prev.feeling_tags.includes(tag)
          ? prev.feeling_tags.filter(t => t !== tag)
          : [...prev.feeling_tags, tag]
      }))
    } else if (selectedEntry) {
      setSelectedEntry(prev => prev ? {
        ...prev,
        feeling_tags: prev.feeling_tags.includes(tag)
          ? prev.feeling_tags.filter(t => t !== tag)
          : [...prev.feeling_tags, tag]
      } : null)
    }
  }

  const filteredEntries = entries.filter(entry =>
    entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.feeling_tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const getTagColor = (index: number) => {
    return tagColors[index % tagColors.length]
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
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Personal Diary</h1>
            <p className="text-gray-600">Capture your thoughts and memories</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white/70 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCreating(true)}
              className="px-6 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>New Entry</span>
            </motion.button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Entry List */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg h-[calc(100vh-200px)] overflow-y-auto"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <BookOpen className="mr-2 text-peach-500" size={20} />
                Your Entries ({filteredEntries.length})
              </h2>

              <div className="space-y-3">
                {filteredEntries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setSelectedEntry(entry)}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                      selectedEntry?.id === entry.id
                        ? 'bg-gradient-to-r from-mint-100 to-lavender-100 shadow-md'
                        : 'bg-white/50 hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">
                        {entry.title || 'Untitled Entry'}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {format(new Date(entry.date), 'MMM d')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {entry.content}
                    </p>
                    {entry.feeling_tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {entry.feeling_tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={tag}
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(index)}`}
                          >
                            {tag}
                          </span>
                        ))}
                        {entry.feeling_tags.length > 3 && (
                          <span className="text-xs text-gray-400">+{entry.feeling_tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Entry Detail/Editor */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 shadow-lg h-[calc(100vh-200px)]"
            >
              {isCreating ? (
                /* New Entry Form */
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">New Entry</h2>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setIsCreating(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => saveEntry(newEntry)}
                        disabled={loading || !newEntry.title || !newEntry.content}
                        className="px-4 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
                      >
                        <Save size={16} />
                        <span>{loading ? 'Saving...' : 'Save Entry'}</span>
                      </motion.button>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="flex space-x-4">
                      <input
                        type="date"
                        value={newEntry.date}
                        onChange={(e) => setNewEntry(prev => ({ ...prev, date: e.target.value }))}
                        className="px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                      />
                      <input
                        type="text"
                        placeholder="Entry title..."
                        value={newEntry.title}
                        onChange={(e) => setNewEntry(prev => ({ ...prev, title: e.target.value }))}
                        className="flex-1 px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                      />
                    </div>

                    <textarea
                      placeholder="Write your thoughts..."
                      value={newEntry.content}
                      onChange={(e) => setNewEntry(prev => ({ ...prev, content: e.target.value }))}
                      className="w-full flex-1 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300 resize-none"
                    />

                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">How are you feeling?</h3>
                      <div className="flex flex-wrap gap-2">
                        {feelingTags.map((tag, index) => (
                          <button
                            key={tag}
                            onClick={() => toggleFeelingTag(tag, true)}
                            className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                              newEntry.feeling_tags.includes(tag)
                                ? `${getTagColor(index)} shadow-md`
                                : 'bg-white/50 text-gray-600 hover:bg-white/80'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : selectedEntry ? (
                /* Entry Detail View */
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">{selectedEntry.title}</h2>
                      <p className="text-gray-600">{format(new Date(selectedEntry.date), 'EEEE, MMMM d, yyyy')}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        <Edit3 size={20} />
                      </button>
                      <button
                        onClick={() => deleteEntry(selectedEntry.id)}
                        className="p-2 text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    /* Edit Mode */
                    <div className="flex-1 space-y-4">
                      <div className="flex space-x-4">
                        <input
                          type="date"
                          value={selectedEntry.date}
                          onChange={(e) => setSelectedEntry(prev => prev ? { ...prev, date: e.target.value } : null)}
                          className="px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                        />
                        <input
                          type="text"
                          value={selectedEntry.title}
                          onChange={(e) => setSelectedEntry(prev => prev ? { ...prev, title: e.target.value } : null)}
                          className="flex-1 px-4 py-2 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300"
                        />
                      </div>

                      <textarea
                        value={selectedEntry.content}
                        onChange={(e) => setSelectedEntry(prev => prev ? { ...prev, content: e.target.value } : null)}
                        className="w-full flex-1 px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-mint-300 resize-none"
                      />

                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">Feelings</h3>
                        <div className="flex flex-wrap gap-2">
                          {feelingTags.map((tag, index) => (
                            <button
                              key={tag}
                              onClick={() => toggleFeelingTag(tag)}
                              className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                                selectedEntry.feeling_tags.includes(tag)
                                  ? `${getTagColor(index)} shadow-md`
                                  : 'bg-white/50 text-gray-600 hover:bg-white/80'
                              }`}
                            >
                              {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2 pt-4">
                        <button
                          onClick={() => setIsEditing(false)}
                          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                        >
                          Cancel
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => saveEntry(selectedEntry)}
                          disabled={loading}
                          className="px-4 py-2 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 flex items-center space-x-2"
                        >
                          <Save size={16} />
                          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    /* View Mode */
                    <div className="flex-1 overflow-y-auto">
                      <div className="prose prose-gray max-w-none">
                        <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                          {selectedEntry.content}
                        </div>
                      </div>

                      {selectedEntry.feeling_tags.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                            <Heart className="mr-2 text-red-400" size={20} />
                            Feelings
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {selectedEntry.feeling_tags.map((tag, index) => (
                              <span
                                key={tag}
                                className={`px-3 py-2 rounded-full text-sm font-medium ${getTagColor(index)}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Empty State */
                <div className="h-full flex items-center justify-center text-center">
                  <div>
                    <BookOpen size={64} className="mx-auto mb-4 text-gray-300" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No entry selected</h3>
                    <p className="text-gray-500 mb-6">Choose an entry from the list or create a new one</p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsCreating(true)}
                      className="px-6 py-3 bg-gradient-to-r from-mint-400 to-lavender-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center space-x-2 mx-auto"
                    >
                      <Plus size={20} />
                      <span>Write Your First Entry</span>
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Diary