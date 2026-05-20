import { useState } from 'react'
import { clsx } from 'clsx'

type DayStatus = 'empty' | 'missed' | 'done' | 'today'

interface DayData {
  id: number
  status: DayStatus
}

// Generate seeded data
const initialDays: DayData[] = Array.from({ length: 60 }, (_, i) => {
  const day = i + 1
  if (day <= 45) {
    if (day === 12 || day === 28 || day === 35) return { id: day, status: 'missed' }
    return { id: day, status: 'done' }
  }
  if (day === 46) return { id: day, status: 'today' }
  return { id: day, status: 'empty' }
})

export function StreakTracker() {
  const [days, setDays] = useState<DayData[]>(initialDays)
  const [completedToday, setCompletedToday] = useState(false)
  const [burst, setBurst] = useState(false)
  const todayId = 46

  // Calculate live streak
  let streak = 0
  for (let i = todayId - 1; i >= 0; i--) {
    if (i === todayId - 1 && !completedToday) {
      if (days[i].status === 'done') streak++
      else break
    } else if (i === todayId - 1 && completedToday) {
      streak++ // today is done
    } else {
      if (days[i].status === 'done') streak++
      else break
    }
  }

  // Handle Mark Complete
  const handleMarkComplete = () => {
    if (completedToday) return
    setCompletedToday(true)
    setDays(prev => prev.map(d => d.id === todayId ? { ...d, status: 'done' } : d))
    setBurst(true)
    setTimeout(() => setBurst(false), 2000)
  }

  // Flame properties based on streak
  let flameHeight = 40
  let flameScale = 1
  if (streak === 0) {
    flameHeight = 20
    flameScale = 0.5
  } else if (streak <= 7) {
    flameHeight = 80
    flameScale = 0.8
  } else if (streak <= 20) {
    flameHeight = 120
    flameScale = 1
  } else {
    flameHeight = 160
    flameScale = 1.2
  }

  return (
    <div className="w-full min-h-[700px] bg-emberVoid rounded-3xl relative overflow-hidden flex flex-col items-center py-12 px-6 font-sans">
      {/* Background radial glow */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full pointer-events-none blur-3xl opacity-30 transition-all duration-1000"
        style={{ background: `radial-gradient(circle, ${streak > 0 ? '#e85d04' : '#2a2d35'} 0%, transparent 70%)` }}
      />

      {/* Flame SVG Container */}
      <div className="relative w-full max-w-[480px] h-[200px] flex items-end justify-center mb-6 z-10">
        <div className="relative flex justify-center animate-float" style={{ height: flameHeight, transition: 'height 1s ease-in-out' }}>
          
          {/* Particles */}
          {streak > 0 && [...Array(8)].map((_, i) => (
            <div 
              key={i} 
              className="absolute w-1.5 h-1.5 bg-emberHigh rounded-full opacity-0 animate-emberFloat"
              style={{
                left: `${50 + (Math.random() * 40 - 20)}%`,
                bottom: `${Math.random() * 20}px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}

          {/* Core Flame */}
          {streak > 0 ? (
            <svg 
              viewBox="0 0 100 100" 
              className="w-full h-full overflow-visible animate-flicker"
              style={{ transform: `scale(${flameScale})`, transition: 'transform 1s ease-out' }}
            >
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <path 
                d="M50 10 C50 10, 30 40, 30 70 C30 85, 40 95, 50 95 C60 95, 70 85, 70 70 C70 40, 50 10, 50 10 Z" 
                fill="#e85d04" 
                filter="url(#glow)"
                className={clsx(burst && "animate-pulse")}
              />
              <path 
                d="M50 30 C50 30, 40 50, 40 70 C40 80, 45 85, 50 85 C55 85, 60 80, 60 70 C60 50, 50 30, 50 30 Z" 
                fill="#ffba08" 
              />
              <path 
                d="M50 50 C50 50, 45 65, 45 75 C45 80, 48 82, 50 82 C52 82, 55 80, 55 75 C55 65, 50 50, 50 50 Z" 
                fill="#ffffff" 
              />
            </svg>
          ) : (
            // Dead ember
            <div className="w-12 h-6 bg-emberMissed rounded-full relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] mix-blend-overlay"></div>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-emberLow blur-sm"></div>
            </div>
          )}
        </div>
        
        {/* Smoldering horizontal rule */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] rounded-full" 
          style={{ background: 'linear-gradient(90deg, transparent, #e85d04 50%, transparent)' }}
        />
      </div>

      {/* Typography */}
      <div className="text-center mb-10 z-10">
        <h2 className="font-cinzel font-bold text-5xl mb-2 tracking-wider text-white" style={{ textShadow: streak > 0 ? '0 2px 20px rgba(232,93,4,0.5)' : 'none' }}>
          🔥 Day {streak}
        </h2>
        <p className="font-dmmono uppercase tracking-[0.3em] text-sm text-emberHigh opacity-80">
          Don't break the chain.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-10 gap-1 w-full max-w-[480px] justify-center z-10 mb-12">
        {days.map((day) => {
          let cellBg = 'bg-emberEmpty'
          let cellGlow = ''

          if (day.status === 'missed') {
            cellBg = 'bg-emberMissed'
          } else if (day.status === 'done') {
            const distance = todayId - day.id
            if (distance < 7) cellBg = 'bg-emberHigh'
            else if (distance < 21) cellBg = 'bg-emberMid'
            else cellBg = 'bg-emberLow'
          } else if (day.status === 'today') {
            cellBg = 'bg-emberEmpty border-2 border-emberHigh'
            cellGlow = 'animate-rippleGlow'
          }

          // Stagger effect when burst is active
          const delay = Math.abs(todayId - day.id) * 0.05
          const burstStyle = burst && day.status === 'done' ? { animation: `rippleGlow 1s ease-out ${delay}s` } : {}

          return (
            <div 
              key={day.id}
              title={`Day ${day.id}`}
              className={clsx(
                "w-9 h-9 rounded-md transition-colors duration-500 relative",
                cellBg,
                cellGlow
              )}
              style={burstStyle}
            >
              {/* Optional: subtle border for 'done' cells to feel organic */}
              {day.status === 'done' && (
                <div className="absolute inset-0 border border-black/20 rounded-md mix-blend-overlay" />
              )}
            </div>
          )
        })}
      </div>

      {/* Action Button */}
      <button 
        onClick={handleMarkComplete}
        disabled={completedToday}
        className={clsx(
          "px-8 py-4 rounded-full font-cinzel font-bold tracking-widest uppercase transition-all duration-300 z-10",
          completedToday 
            ? "bg-emberMissed text-white/30 cursor-not-allowed" 
            : "bg-emberVoid border border-emberHigh text-emberHigh hover:bg-emberHigh hover:text-emberVoid hover:shadow-[0_0_30px_rgba(255,186,8,0.4)]"
        )}
      >
        {completedToday ? 'Chain Forged' : 'Mark Today Complete'}
      </button>

    </div>
  )
}
