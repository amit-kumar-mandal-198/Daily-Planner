import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { CheckCircle2, Flame, TrendingUp, Check } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { clsx } from 'clsx'
import { PomodoroTimer } from './PomodoroTimer'
import { StreakTracker } from './StreakTracker'
import { ConstellationTracker } from './ConstellationTracker'
import { Gyroscope3D } from './Gyroscope3D'
import { AmbientMixer } from './AmbientMixer'
import { CaptainsLog } from './CaptainsLog'
import { Terminal } from 'lucide-react'
import { useState } from 'react'

export function Dashboard() {
  const { tasks, daySummaries, setDayMood, toggleTask, isHyperFocus } = useStore()
  const [isLogOpen, setIsLogOpen] = useState(false)
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  
  const todaysTasks = tasks.filter(t => t.date === todayStr)
  const completedToday = todaysTasks.filter(t => t.completed).length
  const totalToday = todaysTasks.length

  const todayMood = daySummaries[todayStr]?.mood

  // Upcoming focus tasks (incomplete today tasks, sorted by time)
  const focusTasks = todaysTasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      // Basic time string comparison works if format is HH:MM AM/PM, but for robust sort:
      const aDate = new Date(`${todayStr} ${a.time}`)
      const bDate = new Date(`${todayStr} ${b.time}`)
      return aDate.getTime() - bDate.getTime()
    })
    .slice(0, 3)

  // Basic streak calculation (how many consecutive days with at least 1 completed task)
  let streak = 0
  let checkDate = new Date()
  while (true) {
    const dStr = format(checkDate, 'yyyy-MM-dd')
    const hasCompleted = tasks.some(t => t.date === dStr && t.completed)
    if (hasCompleted) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }

  // Weekly avg (last 7 days completed vs total)
  let weekCompleted = 0
  let weekTotal = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dStr = format(d, 'yyyy-MM-dd')
    const dTasks = tasks.filter(t => t.date === dStr)
    weekTotal += dTasks.length
    weekCompleted += dTasks.filter(t => t.completed).length
  }
  const weeklyAvg = weekTotal === 0 ? 0 : Math.round((weekCompleted / weekTotal) * 100)

  if (isHyperFocus) {
    return (
      <div className="w-full flex flex-col md:flex-row items-center justify-center gap-8 h-[80vh]">
        <div className="flex-1 max-w-[480px]">
          <PomodoroTimer />
        </div>
        <div className="w-full md:w-[360px]">
          <AmbientMixer />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <CaptainsLog isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} />
      <header className="flex justify-between items-end">
        <div>
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-serif text-forest mb-2"
          >
            Good Morning
          </motion.h2>
          <p className="text-sage-600">
            {format(today, 'EEEE, MMMM do')}
          </p>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={() => setIsLogOpen(true)}
            className="flex items-center gap-2 bg-[#00ff41]/10 text-[#00ff41] border border-[#00ff41]/30 hover:bg-[#00ff41] hover:text-black transition-all px-4 py-2 rounded-xl font-dmmono text-sm uppercase tracking-widest shadow-[0_0_15px_rgba(0,255,65,0.1)] hover:shadow-[0_0_20px_rgba(0,255,65,0.4)]"
          >
            <Terminal className="w-4 h-4" /> Log Entry
          </button>
          <div className="flex items-center gap-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/40">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium text-sage-700">Ready to bloom</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Tasks Done', value: `${completedToday}/${totalToday}`, icon: CheckCircle2, color: 'text-sage-500', bg: 'bg-sage-100/50' },
          { label: 'Current Streak', value: `${streak} Days`, icon: Flame, color: 'text-peach-500', bg: 'bg-peach-100/50' },
          { label: 'Weekly Avg', value: `${weeklyAvg}%`, icon: TrendingUp, color: 'text-rose-400', bg: 'bg-rose-100/50' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 rounded-3xl flex items-center gap-4"
          >
            <div className={`p-4 rounded-2xl ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-sage-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-semibold text-forest">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="w-full">
        <Gyroscope3D />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Today's Focus */}
        <section className="glass-panel p-6 md:p-8 rounded-3xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-forest">Today's Focus</h3>
            <span className="text-sm text-sage-500">{focusTasks.length} remaining</span>
          </div>
          
          <div className="space-y-4">
            {focusTasks.length > 0 ? focusTasks.map(task => (
              <div key={task.id} className="p-4 rounded-2xl bg-white border border-sage-100 flex justify-between items-center group">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className="w-5 h-5 rounded-full border-2 border-sage-300 flex items-center justify-center text-transparent hover:border-sage-400 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <div>
                    <p className="font-medium text-sage-800">{task.title}</p>
                    <p className="text-sm text-sage-500">{task.time}</p>
                  </div>
                </div>
                <span className={clsx(
                  "text-xs px-2 py-0.5 rounded-full",
                  task.priority === 'High' ? 'bg-rose-100 text-rose-700' :
                  task.priority === 'Medium' ? 'bg-peach-100 text-peach-700' :
                  'bg-sage-100 text-sage-600'
                )}>
                  {task.priority}
                </span>
              </div>
            )) : (
              <div className="text-center py-6 text-sage-500">
                <p>All caught up for now! ✨</p>
              </div>
            )}
          </div>
        </section>

        {/* Mood Check-in */}
        <section className="glass-panel p-6 md:p-8 rounded-3xl flex flex-col justify-center items-center text-center">
          <h3 className="text-xl font-semibold text-forest mb-2">How are you feeling?</h3>
          <p className="text-sage-600 mb-6">Take a moment to check in with yourself.</p>
          <div className="flex gap-4">
            {['🌱', '☀️', '🌧️', '🌪️'].map((emoji) => (
              <button
                key={emoji}
                onClick={() => setDayMood(todayStr, emoji)}
                className={clsx(
                  "w-12 h-12 text-2xl bg-white rounded-full border transition-all duration-200 hover:scale-110",
                  todayMood === emoji 
                    ? "border-sage-500 shadow-md ring-2 ring-sage-200 ring-offset-2" 
                    : "border-sage-200 hover:shadow-md"
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
          {todayMood && (
            <p className="mt-4 text-sm text-sage-500 animate-fade-in">
              Mood logged for today!
            </p>
          )}
        </section>
      </div>

      {/* Deep Work Timer Section */}
      <section className="mt-8">
        <PomodoroTimer />
      </section>

      {/* Consistency Tracker Section */}
      <section className="mt-8">
        <StreakTracker />
      </section>

      {/* Goal Constellation Section */}
      <section className="mt-8">
        <ConstellationTracker />
      </section>
    </div>
  )
}
