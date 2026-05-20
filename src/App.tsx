import { useState } from 'react'
import { Layout } from './components/Layout'
import { Dashboard } from './components/Dashboard'
import { DayPlanner } from './components/DayPlanner'
import { History } from './components/History'
import { HabitTracker } from './components/HabitTracker'
import { motion, AnimatePresence } from 'framer-motion'

export type View = 'dashboard' | 'planner' | 'habits' | 'history'

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard')

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full"
        >
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'planner' && <DayPlanner />}
          {currentView === 'habits' && <HabitTracker />}
          {currentView === 'history' && <History />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  )
}

export default App
