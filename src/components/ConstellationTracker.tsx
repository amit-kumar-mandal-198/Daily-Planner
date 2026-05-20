import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'

const STARDATA = [
  { id: 0, x: 20, y: 30, active: true, title: 'Learn React' },
  { id: 1, x: 45, y: 15, active: true, title: 'Build Project' },
  { id: 2, x: 75, y: 40, active: true, title: 'Deploy App' },
  { id: 3, x: 85, y: 75, active: false, title: 'Get Users' },
  { id: 4, x: 50, y: 85, active: false, title: 'Monetize' },
  { id: 5, x: 15, y: 65, active: false, title: 'Scale' },
]

const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],
  [1, 4]
]

export function ConstellationTracker() {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)

  return (
    <div className="w-full min-h-[400px] bg-void rounded-3xl relative overflow-hidden flex items-center justify-center p-8 group">
      {/* Background Starfield */}
      <div 
        className="absolute inset-0 opacity-30 animate-drift pointer-events-none mix-blend-screen"
        style={{
          backgroundImage: 'radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 50px 160px, #ffffff, rgba(0,0,0,0))',
          backgroundSize: '200px 200px'
        }}
      />
      
      <div className="absolute top-6 left-8 z-20">
        <h3 className="font-orbitron tracking-widest text-lg text-white">GOAL CONSTELLATION</h3>
        <p className="font-dmmono text-xs text-white/50 tracking-wider">MAPPING YOUR PROGRESS</p>
      </div>

      <div className="relative w-full max-w-[500px] h-[300px] z-10 mt-8">
        <svg className="absolute inset-0 w-full h-full overflow-visible">
          {/* Draw Connections */}
          {CONNECTIONS.map(([i, j], idx) => {
            const starA = STARDATA[i]
            const starB = STARDATA[j]
            const isConnectionActive = starA.active && starB.active
            
            return (
              <motion.line
                key={`line-${idx}`}
                x1={`${starA.x}%`}
                y1={`${starA.y}%`}
                x2={`${starB.x}%`}
                y2={`${starB.y}%`}
                stroke={isConnectionActive ? '#00e5ff' : 'rgba(255,255,255,0.1)'}
                strokeWidth={isConnectionActive ? 2 : 1}
                strokeDasharray={isConnectionActive ? 'none' : '4 4'}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, delay: idx * 0.2 }}
                style={{
                  filter: isConnectionActive ? 'drop-shadow(0 0 5px rgba(0,229,255,0.8))' : 'none'
                }}
              />
            )
          })}
        </svg>

        {/* Draw Stars */}
        {STARDATA.map((star) => (
          <div
            key={star.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 group/star cursor-pointer"
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
            onMouseEnter={() => setHoveredStar(star.id)}
            onMouseLeave={() => setHoveredStar(null)}
          >
            <div 
              className={clsx(
                "w-4 h-4 rounded-full transition-all duration-300",
                star.active 
                  ? "bg-white shadow-[0_0_15px_#00e5ff,inset_0_0_5px_#00e5ff]" 
                  : "bg-white/10 border border-white/20"
              )}
            />
            
            {/* Tooltip */}
            <AnimatePresence>
              {hoveredStar === star.id && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-void border border-cyan-400/30 px-3 py-1.5 rounded text-xs font-dmmono text-cyan-400 tracking-wider shadow-[0_0_10px_rgba(0,229,255,0.2)] z-30 pointer-events-none"
                >
                  {star.title} {star.active ? '✓' : ''}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  )
}
