import { useState, useEffect, useCallback } from 'react'
import { Play, Pause, RotateCcw, Eye, EyeOff } from 'lucide-react'
import { useStore } from '../store/StoreContext'
import { clsx } from 'clsx'

const WORK_TIME = 25 * 60
const BREAK_TIME = 5 * 60

export function PomodoroTimer() {
  const [mode, setMode] = useState<'work' | 'break'>('work')
  const [timeLeft, setTimeLeft] = useState(WORK_TIME)
  const [isActive, setIsActive] = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const { isHyperFocus, setIsHyperFocus } = useStore()

  const playChime = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext
      const ctx = new AudioContext()
      
      const osc = ctx.createOscillator()
      const gainNode = ctx.createGain()
      
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime) // A5
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1)
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      gainNode.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.1)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2)
      
      osc.connect(gainNode)
      gainNode.connect(ctx.destination)
      
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 2)
    } catch (e) {
      console.error('AudioContext not supported', e)
    }
  }, [])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (isActive && timeLeft === 0) {
      playChime()
      if (mode === 'work') {
        setMode('break')
        setTimeLeft(BREAK_TIME)
        setSessionsCompleted(prev => prev + 1)
      } else {
        setMode('work')
        setTimeLeft(WORK_TIME)
        setIsActive(false)
      }
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeLeft, mode, playChime])

  const toggleTimer = () => setIsActive(!isActive)
  
  const resetTimer = () => {
    setIsActive(false)
    setMode('work')
    setTimeLeft(WORK_TIME)
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const totalTime = mode === 'work' ? WORK_TIME : BREAK_TIME
  const progress = timeLeft / totalTime
  const dashArray = 2 * Math.PI * 120 // r=120
  const dashOffset = dashArray * (1 - progress)

  const accentColor = mode === 'work' ? '#00e5ff' : '#ffb347'
  const accentGlow = mode === 'work' ? 'rgba(0, 229, 255, 0.4)' : 'rgba(255, 179, 71, 0.4)'
  const accentClass = mode === 'work' ? 'text-cyan-400' : 'text-amber-400'

  return (
    <div className="relative w-full h-full min-h-[600px] bg-void rounded-3xl overflow-hidden flex items-center justify-center font-sans group">
      {/* Noise Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />
      
      {/* Starfield Background */}
      <div 
        className="absolute inset-0 opacity-40 animate-drift pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 50px 160px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 90px 40px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 130px 80px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 160px 120px, #ffffff, rgba(0,0,0,0))',
          backgroundSize: '200px 200px'
        }}
      />
      
      {/* Timer Card */}
      <div 
        className="relative z-10 w-[360px] p-8 flex flex-col items-center animate-float rounded-3xl border border-white/5 bg-white/5 backdrop-blur-md"
        style={{
          boxShadow: `0 0 40px ${accentGlow}, inset 0 0 20px rgba(255,255,255,0.05)`,
          transition: 'box-shadow 1s ease-in-out'
        }}
      >
        <div className={clsx("text-xs tracking-[0.3em] font-semibold mb-6 transition-colors duration-1000", accentClass)}>
          {mode === 'work' ? 'DEEP WORK' : 'BREAK'}
        </div>
        
        {/* Progress Ring & Countdown */}
        <div className="relative w-[260px] h-[260px] flex items-center justify-center mb-8">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            {/* Background Ring */}
            <circle
              cx="130"
              cy="130"
              r="120"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4"
              fill="none"
            />
            {/* Progress Ring */}
            <circle
              cx="130"
              cy="130"
              r="120"
              stroke={accentColor}
              strokeWidth="6"
              fill="none"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
              style={{
                filter: `drop-shadow(0 0 8px ${accentColor})`
              }}
            />
          </svg>
          
          <div className="font-orbitron text-5xl text-white tracking-wider flex items-center justify-center w-full" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => setIsHyperFocus(!isHyperFocus)}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all text-white/70 hover:text-white hover:scale-105 active:scale-95"
            title="Toggle Hyper-Focus Mode"
          >
            {isHyperFocus ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          
          <button
            onClick={toggleTimer}
            className="w-14 h-14 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-all text-white hover:scale-105 active:scale-95"
          >
            {isActive ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5 ml-1" fill="currentColor" />}
          </button>
          <button
            onClick={resetTimer}
            className="w-12 h-12 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all text-white/70 hover:text-white hover:scale-105 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Session Orbs */}
        <div className="flex gap-2 h-4">
          {[...Array(Math.max(4, sessionsCompleted + 1))].map((_, i) => (
            <div
              key={i}
              className={clsx(
                "w-2 h-2 rounded-full transition-all duration-500",
                i < sessionsCompleted
                  ? `bg-cyan-400 shadow-[0_0_8px_rgba(0,229,255,0.8)] scale-100 opacity-100`
                  : "bg-white/20 scale-75 opacity-50"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
