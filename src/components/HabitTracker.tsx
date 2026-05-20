import { useState } from 'react'
import { Plus, X, Check, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { clsx } from 'clsx'
import { format, getDaysInMonth, addMonths, subMonths, isToday, isBefore, isSameDay } from 'date-fns'

export function HabitTracker() {
  const { habits, addHabit, deleteHabit, toggleHabitDay } = useStore()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [isAdding, setIsAdding] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')

  const daysInMonth = getDaysInMonth(currentMonth)
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  // Generate array of date objects for the month
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1))

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newHabitName.trim()) return
    addHabit(newHabitName.trim())
    setNewHabitName('')
    setIsAdding(false)
  }

  // Calculate completion rate for a habit this month
  const getCompletionRate = (habitId: string) => {
    const habit = habits.find(h => h.id === habitId)
    if (!habit) return 0
    const today = new Date()
    const relevantDays = days.filter(d => isBefore(d, today) || isSameDay(d, today))
    if (relevantDays.length === 0) return 0
    const completed = relevantDays.filter(d => habit.completions[format(d, 'yyyy-MM-dd')]).length
    return Math.round((completed / relevantDays.length) * 100)
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-serif text-forest">Habit Matrix</h2>
        <p className="text-sage-600">Build discipline, one day at a time.</p>
      </header>

      <div className="w-full bg-void rounded-3xl relative overflow-hidden p-6 md:p-8 border border-white/10 shadow-[0_0_40px_rgba(0,229,255,0.05)]">
      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,229,255,0.06)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-orbitron tracking-widest text-lg text-white">HABIT MATRIX</h3>
          <p className="font-dmmono text-xs text-white/40 tracking-wider mt-1">DAILY DISCIPLINE TRACKER</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month navigation */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
            <button
              onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
              className="text-white/50 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-dmmono text-sm text-cyan-400 tracking-wider min-w-[110px] text-center">
              {format(currentMonth, 'MMM yyyy').toUpperCase()}
            </span>
            <button
              onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
              className="text-white/50 hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-400 hover:text-void transition-all text-sm font-semibold tracking-wider"
          >
            <Plus className="w-4 h-4" /> NEW
          </button>
        </div>
      </div>

      {/* Add Habit Form */}
      {isAdding && (
        <div className="relative z-10 mb-6">
          <form onSubmit={handleAddHabit} className="flex items-center gap-3">
            <input
              autoFocus
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="e.g. Drink 8 glasses of water"
              className="flex-1 bg-white/5 border border-white/20 text-white placeholder:text-white/30 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-400/50 focus:shadow-[0_0_15px_rgba(0,229,255,0.15)] font-dmmono text-sm transition-all"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-400 hover:bg-cyan-400 hover:text-void flex items-center justify-center transition-all"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setIsAdding(false); setNewHabitName('') }}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white flex items-center justify-center transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Grid */}
      {habits.length === 0 ? (
        <div className="relative z-10 text-center py-16">
          <div className="text-4xl mb-4">🎯</div>
          <p className="text-white/50 font-dmmono text-sm tracking-wider mb-4">NO HABITS CONFIGURED</p>
          <button
            onClick={() => setIsAdding(true)}
            className="px-6 py-3 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-400 hover:text-void transition-all text-sm font-semibold tracking-widest"
          >
            + ADD YOUR FIRST HABIT
          </button>
        </div>
      ) : (
        <div className="relative z-10 overflow-x-auto custom-scrollbar">
          <table className="w-full border-collapse min-w-[700px]">
            <thead>
              <tr>
                <th className="text-left pb-3 pr-4 sticky left-0 bg-void z-10 min-w-[160px]">
                  <span className="font-dmmono text-xs text-white/30 tracking-widest">HABIT</span>
                </th>
                {days.map((day) => {
                  const dayIsToday = isToday(day)
                  return (
                    <th
                      key={day.getDate()}
                      className={clsx(
                        "pb-3 px-0 w-8 text-center",
                        dayIsToday && "relative"
                      )}
                    >
                      <span className={clsx(
                        "font-dmmono text-[10px] block",
                        dayIsToday ? "text-cyan-400 font-bold" : "text-white/25"
                      )}>
                        {day.getDate()}
                      </span>
                      {dayIsToday && (
                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyan-400 shadow-[0_0_6px_#00e5ff]" />
                      )}
                    </th>
                  )
                })}
                <th className="pb-3 pl-3 text-right min-w-[55px]">
                  <span className="font-dmmono text-[10px] text-white/30 tracking-widest">RATE</span>
                </th>
                <th className="pb-3 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => {
                const rate = getCompletionRate(habit.id)
                return (
                  <tr key={habit.id} className="group border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="py-2 pr-4 sticky left-0 bg-void z-10">
                      <span className="text-white/80 text-sm font-medium truncate block max-w-[160px]" title={habit.name}>
                        {habit.name}
                      </span>
                    </td>
                    {days.map((day) => {
                      const dateStr = format(day, 'yyyy-MM-dd')
                      const isDone = !!habit.completions[dateStr]
                      const dayIsToday = isToday(day)
                      const isPast = isBefore(day, new Date()) && !dayIsToday
                      const isFuture = !isPast && !dayIsToday

                      return (
                        <td key={dateStr} className="py-2 px-0 text-center">
                          <button
                            onClick={() => toggleHabitDay(habit.id, dateStr)}
                            className={clsx(
                              "w-6 h-6 rounded-md flex items-center justify-center transition-all duration-300 mx-auto",
                              isDone
                                ? "bg-cyan-400 shadow-[0_0_10px_rgba(0,229,255,0.5)] text-void scale-100"
                                : dayIsToday
                                  ? "bg-white/10 border border-cyan-400/40 hover:bg-cyan-400/20 animate-pulse"
                                  : isPast
                                    ? "bg-white/[0.03] border border-white/10 hover:border-white/30"
                                    : "bg-white/[0.02] border border-white/5 opacity-40 cursor-default",
                              isDone && "hover:bg-cyan-400/80"
                            )}
                            disabled={isFuture}
                            title={`${habit.name} — ${format(day, 'MMM d')}`}
                          >
                            {isDone && <Check className="w-3 h-3" strokeWidth={3} />}
                          </button>
                        </td>
                      )
                    })}
                    <td className="py-2 pl-3 text-right">
                      <span className={clsx(
                        "font-dmmono text-xs font-bold tabular-nums",
                        rate >= 80 ? "text-cyan-400" :
                        rate >= 50 ? "text-amber-400" :
                        "text-white/30"
                      )}>
                        {rate}%
                      </span>
                    </td>
                    <td className="py-2 pl-1">
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/0 group-hover:text-white/30 hover:!text-rose-400 transition-all"
                        title="Delete habit"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </div>
  )
}
