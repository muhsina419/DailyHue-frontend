import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Home, 
  Calendar, 
  CalendarDays, 
  CalendarRange, 
  CalendarX2,
  Heart,
  BookOpen,
  Lightbulb,
  Download,
  Menu,
  X,
  LogOut
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const Navigation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const { signOut } = useAuth()

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/daily', label: 'Daily Planner', icon: Calendar },
    { path: '/weekly', label: 'Weekly Planner', icon: CalendarDays },
    { path: '/monthly', label: 'Monthly Planner', icon: CalendarRange },
    { path: '/yearly', label: 'Yearly Planner', icon: CalendarX2 },
    { path: '/mood', label: 'Mood Tracker', icon: Heart },
    { path: '/diary', label: 'Diary', icon: BookOpen },
    { path: '/reflections', label: 'Reflections', icon: Lightbulb },
    { path: '/export', label: 'Export', icon: Download },
  ]

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-white/80 backdrop-blur-sm rounded-full p-2 shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Desktop Sidebar */}
      <motion.nav
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-gradient-to-br from-mint-100 to-lavender-100 backdrop-blur-sm border-r border-white/20 shadow-xl z-40 flex-col"
      >
        <div className="p-6">
          <Link to="/dashboard" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-r from-mint-400 to-lavender-400 rounded-full flex items-center justify-center">
              <Heart className="text-white" size={20} />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-mint-600 to-lavender-600 bg-clip-text text-transparent">
              Daily Hue
            </span>
          </Link>
        </div>

        <div className="flex-1 px-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-white/60 text-mint-700 shadow-md'
                        : 'text-gray-600 hover:bg-white/40 hover:text-mint-600'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="p-4">
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-3 w-full px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </motion.nav>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.nav
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed left-0 top-0 h-full w-64 bg-gradient-to-br from-mint-100 to-lavender-100 backdrop-blur-sm shadow-xl z-50 flex flex-col md:hidden"
            >
              <div className="p-6 pt-16">
                <Link to="/dashboard" className="flex items-center space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-r from-mint-400 to-lavender-400 rounded-full flex items-center justify-center">
                    <Heart className="text-white" size={20} />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-mint-600 to-lavender-600 bg-clip-text text-transparent">
                    Daily Hue
                  </span>
                </Link>
              </div>

              <div className="flex-1 px-4">
                <ul className="space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const isActive = location.pathname === item.path
                    
                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          onClick={() => setIsOpen(false)}
                          className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                            isActive
                              ? 'bg-white/60 text-mint-700 shadow-md'
                              : 'text-gray-600 hover:bg-white/40 hover:text-mint-600'
                          }`}
                        >
                          <Icon size={20} />
                          <span className="font-medium">{item.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="p-4">
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-3 w-full px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200"
                >
                  <LogOut size={20} />
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navigation