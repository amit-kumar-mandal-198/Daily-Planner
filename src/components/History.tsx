import { motion } from 'framer-motion'
import { Calendar as CalendarIcon, Filter, Search } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { format, subDays, isSameDay } from 'date-fns'

export function History() {
  const { tasks, daySummaries } = useStore()
  
  const heatmapData = Array.from({ length: 35 }).map((_, i) => {
    const d = subDays(new Date(), 34 - i)
    const dStr = format(d, 'yyyy-MM-dd')
    const dTasks = tasks.filter(t => t.date === dStr)
    const completed = dTasks.filter(t => t.completed).length
    let level = 0
    if (completed > 0) level = 1
    if (completed >= 3) level = 2
    if (completed >= 6) level = 3
    return { date: d, dateStr: dStr, level, completed }
  })

  const allDatesWithTasks = Array.from(new Set(tasks.map(t => t.date)))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    .slice(0, 6)

  const pastDays = allDatesWithTasks.map(dateStr => {
    const dTasks = tasks.filter(t => t.date === dateStr)
    const completed = dTasks.filter(t => t.completed).length
    const total = dTasks.length
    const categoryCounts: Record<string, number> = {}
    dTasks.forEach(t => { categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1 })
    const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Mixed'
    let label = format(new Date(dateStr), 'MMM do')
    if (isSameDay(new Date(dateStr), subDays(new Date(), 1))) label = 'Yesterday'
    if (isSameDay(new Date(dateStr), new Date())) label = 'Today'
    return { date: label, fullDate: dateStr, completed, total, mood: daySummaries[dateStr]?.mood || '—', topCategory }
  })

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-serif text-forest mb-2">Your Journey</h2>
          <p className="text-sage-600">Review your past days and progress.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-sage-400" />
            <input type="text" placeholder="Search history..." className="pl-9 pr-4 py-2 rounded-xl border border-sage-200 bg-white/50 focus:outline-none focus:ring-2 focus:ring-sage-300 w-full md:w-auto" />
          </div>
          <button className="p-2 rounded-xl border border-sage-200 bg-white/50 hover:bg-white text-sage-600">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </header>

      <section className="glass-panel p-6 rounded-3xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-forest flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-sage-500" />
            Activity Overview
          </h3>
          <span className="text-sm text-sage-500">Last 35 days</span>
        </div>
        <div className="flex flex-wrap gap-2 md:gap-3">
          {heatmapData.map((day, i) => (
            <div key={i}
              className={`w-6 h-6 md:w-8 md:h-8 rounded-md transition-colors duration-300 ${
                day.level === 0 ? 'bg-sage-100' : day.level === 1 ? 'bg-sage-300' : day.level === 2 ? 'bg-sage-500' : 'bg-forest'
              }`}
              title={`${format(day.date, 'MMM do, yyyy')} - ${day.completed} tasks`}
            />
          ))}
        </div>
        <div className="flex justify-end items-center gap-2 mt-4 text-xs text-sage-500">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-sage-100" />
            <div className="w-3 h-3 rounded-sm bg-sage-300" />
            <div className="w-3 h-3 rounded-sm bg-sage-500" />
            <div className="w-3 h-3 rounded-sm bg-forest" />
          </div>
          <span>More</span>
        </div>
      </section>

      <section>
        <h3 className="text-xl font-semibold text-forest mb-4">Recent Days</h3>
        {pastDays.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastDays.map((day, i) => (
              <motion.div key={day.fullDate} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="glass-panel p-6 rounded-2xl cursor-pointer hover:-translate-y-1 transition-transform duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-sage-800">{day.date}</h4>
                    <span className="text-sm text-sage-500">{day.topCategory} Focus</span>
                  </div>
                  <span className="text-2xl">{day.mood}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-sage-600">Completion</span>
                    <span className="font-medium text-forest">{day.total === 0 ? 0 : Math.round((day.completed / day.total) * 100)}%</span>
                  </div>
                  <div className="h-2 w-full bg-sage-100 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${day.total === 0 ? 0 : (day.completed / day.total) * 100}%` }}
                      transition={{ duration: 1, delay: 0.2 + (i * 0.1) }} className="h-full bg-sage-400" />
                  </div>
                  <p className="text-xs text-sage-500 text-right mt-1">{day.completed} of {day.total} tasks</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl text-center">
            <p className="text-sage-600">No activity yet. Start planning your days to see your history!</p>
          </div>
        )}
      </section>
    </div>
  )
}
