import type { ReactNode } from 'react'
import { LayoutDashboard, CalendarDays, History as HistoryIcon, Target } from 'lucide-react'
import type { View } from '../App'
import { clsx } from 'clsx'
import { useStore } from '../store/StoreContext'

interface LayoutProps {
  children: ReactNode
  currentView: View
  onViewChange: (view: View) => void
}

export function Layout({ children, currentView, onViewChange }: LayoutProps) {
  const { isHyperFocus } = useStore()
  
  const navItems = [
    { id: 'dashboard' as View, label: 'Home', icon: LayoutDashboard },
    { id: 'planner' as View, label: 'Plan Day', icon: CalendarDays },
    { id: 'habits' as View, label: 'Habits', icon: Target },
    { id: 'history' as View, label: 'History', icon: HistoryIcon },
  ]

  if (isHyperFocus) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative overflow-hidden p-4">
        {/* Deep space void background */}
        <div className="absolute inset-0 bg-void opacity-50 pointer-events-none" />
        <main className="z-10 w-full max-w-4xl flex flex-col items-center justify-center gap-8">
          {children}
        </main>
      </div>
    )
  }

  const hour = new Date().getHours()
  const isNight = hour >= 18 || hour < 6
  const isMorning = hour >= 6 && hour < 12

  const blob1 = isNight ? "bg-indigo-900/40" : isMorning ? "bg-amber-100/60" : "bg-peach-100/50"
  const blob2 = isNight ? "bg-purple-900/30" : isMorning ? "bg-rose-100/40" : "bg-sage-200/40"

  return (
    <div className={clsx("min-h-screen flex flex-col md:flex-row relative overflow-hidden transition-colors duration-1000", isNight ? "bg-slate-50 text-sage-900" : "bg-sage-50 text-sage-900")}>
      {/* Background decorations */}
      <div className={clsx("absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] pointer-events-none transition-colors duration-1000", blob1)} />
      <div className={clsx("absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[100px] pointer-events-none transition-colors duration-1000", blob2)} />
      
      {/* Time-based atmospheric overlay */}
      {isNight && (
        <div className="absolute inset-0 bg-indigo-900/5 pointer-events-none mix-blend-multiply transition-opacity duration-1000" />
      )}
      {isMorning && (
        <div className="absolute inset-0 bg-amber-500/5 pointer-events-none mix-blend-overlay transition-opacity duration-1000" />
      )}

      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <nav className="bg-white/80 backdrop-blur-2xl md:w-72 md:h-screen md:flex-col md:sticky md:top-0 z-20 flex fixed bottom-4 left-4 right-4 p-3 md:p-8 justify-around md:justify-start gap-2 md:gap-4 md:border-r border border-white/60 shadow-2xl shadow-sage-200/50 rounded-3xl md:rounded-none">
        <div className="hidden md:flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-peach-300 to-rose-300 shadow-inner" />
          <h1 className="text-2xl font-bold text-forest tracking-tight">DayBloom</h1>
        </div>

        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={clsx(
              "flex flex-col md:flex-row items-center gap-1.5 md:gap-4 p-3 md:px-5 md:py-3.5 rounded-2xl md:rounded-xl transition-all duration-300 ease-out group",
              currentView === id 
                ? "bg-forest text-white shadow-lg shadow-forest/20 md:-translate-y-0.5" 
                : "text-sage-500 hover:bg-sage-100/80 hover:text-forest hover:-translate-y-0.5"
            )}
          >
            <Icon className={clsx("w-6 h-6 md:w-5 md:h-5 transition-transform duration-300", currentView !== id && "group-hover:scale-110")} />
            <span className={clsx("text-xs md:text-sm font-medium", currentView === id ? "font-semibold tracking-wide" : "")}>{label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 pb-32 md:pb-8 z-0 relative">
        {children}
      </main>
    </div>
  )
}
