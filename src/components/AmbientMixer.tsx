import { useState, useEffect, useRef } from 'react'
import { Volume2, VolumeX, Radio, Waves, CloudRain, Flame, LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'

type Track = {
  id: string
  name: string
  icon: LucideIcon
  color: string
}

const tracks: Track[] = [
  { id: 'brown', name: 'Brown Noise', icon: Radio, color: '#00e5ff' },
  { id: 'space', name: 'Orbital Hum', icon: Waves, color: '#8b5cf6' },
  { id: 'rain', name: 'Distant Rain', icon: CloudRain, color: '#3b82f6' },
  { id: 'fire', name: 'Crackling Fire', icon: Flame, color: '#ffba08' },
]

export function AmbientMixer() {
  const [volumes, setVolumes] = useState<Record<string, number>>({
    brown: 0,
    space: 0,
    rain: 0,
    fire: 0
  })
  
  const [isPlaying, setIsPlaying] = useState(false)
  
  // Web Audio Context refs
  const audioCtxRef = useRef<AudioContext | null>(null)
  const gainNodesRef = useRef<Record<string, GainNode>>({})
  
  useEffect(() => {
    if (!isPlaying) {
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend()
      }
      return
    }
    
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext
      const ctx = new AudioContext()
      audioCtxRef.current = ctx
      
      // Initialize basic synthetic sounds since we don't have actual files
      
      // Brown noise generator
      const bufferSize = 2 * ctx.sampleRate
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const output = noiseBuffer.getChannelData(0)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        output[i] = (lastOut + (0.02 * white)) / 1.02
        lastOut = output[i]
        output[i] *= 3.5 // (roughly) compensate for gain
      }
      
      const brownSource = ctx.createBufferSource()
      brownSource.buffer = noiseBuffer
      brownSource.loop = true
      
      const brownGain = ctx.createGain()
      brownGain.gain.value = volumes.brown / 100
      brownSource.connect(brownGain)
      brownGain.connect(ctx.destination)
      brownSource.start(0)
      gainNodesRef.current['brown'] = brownGain
      
      // Orbital Hum (low sine waves)
      const humOsc = ctx.createOscillator()
      humOsc.type = 'sine'
      humOsc.frequency.value = 55 // Low freq
      const humGain = ctx.createGain()
      humGain.gain.value = volumes.space / 100
      humOsc.connect(humGain)
      humGain.connect(ctx.destination)
      humOsc.start(0)
      gainNodesRef.current['space'] = humGain

      // Rain (high passed white noise)
      const rainBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const rainOut = rainBuffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        rainOut[i] = Math.random() * 2 - 1
      }
      const rainSource = ctx.createBufferSource()
      rainSource.buffer = rainBuffer
      rainSource.loop = true
      const rainFilter = ctx.createBiquadFilter()
      rainFilter.type = 'highpass'
      rainFilter.frequency.value = 1000
      const rainGain = ctx.createGain()
      rainGain.gain.value = volumes.rain / 100
      rainSource.connect(rainFilter)
      rainFilter.connect(rainGain)
      rainGain.connect(ctx.destination)
      rainSource.start(0)
      gainNodesRef.current['rain'] = rainGain

      // Fire (crackle + low noise)
      const fireOsc = ctx.createOscillator()
      fireOsc.type = 'sawtooth'
      fireOsc.frequency.value = 30
      const fireFilter = ctx.createBiquadFilter()
      fireFilter.type = 'lowpass'
      fireFilter.frequency.value = 400
      const fireGain = ctx.createGain()
      fireGain.gain.value = volumes.fire / 100
      fireOsc.connect(fireFilter)
      fireFilter.connect(fireGain)
      fireGain.connect(ctx.destination)
      fireOsc.start(0)
      gainNodesRef.current['fire'] = fireGain
    } else {
      audioCtxRef.current.resume()
    }
    
  }, [isPlaying])

  // Update volumes
  useEffect(() => {
    Object.keys(volumes).forEach(key => {
      const gainNode = gainNodesRef.current[key]
      if (gainNode) {
        // scale exponentially for volume perception, and cap it small so it's ambient
        gainNode.gain.setTargetAtTime((volumes[key] / 100) * 0.3, audioCtxRef.current?.currentTime || 0, 0.1)
      }
    })
  }, [volumes])

  const handleVolumeChange = (id: string, val: number) => {
    setVolumes(prev => ({ ...prev, [id]: val }))
    if (!isPlaying && val > 0) {
      setIsPlaying(true)
    }
  }

  const toggleMaster = () => {
    setIsPlaying(!isPlaying)
  }

  return (
    <div className="w-full max-w-[360px] bg-void border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden group">
      {/* Glow */}
      <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
        style={{ backgroundImage: 'radial-gradient(circle at 50% -20%, #00e5ff, transparent 70%)' }}
      />
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <h3 className="font-orbitron tracking-widest text-sm text-cyan-400">ISOLATION MIXER</h3>
        <button 
          onClick={toggleMaster}
          className="text-white/60 hover:text-white transition-colors"
        >
          {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      <div className="space-y-6 relative z-10">
        {tracks.map(track => {
          const Icon = track.icon
          const vol = volumes[track.id]
          const active = vol > 0 && isPlaying
          return (
            <div key={track.id} className="flex items-center gap-4">
              <div 
                className={clsx(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500",
                  active ? "bg-white/10 shadow-lg" : "bg-white/5 opacity-50"
                )}
                style={{ boxShadow: active ? `0 0 15px ${track.color}40` : 'none' }}
              >
                <Icon className="w-5 h-5 transition-colors" style={{ color: active ? track.color : '#fff' }} />
              </div>
              
              <div className="flex-1 flex flex-col gap-2">
                <div className="flex justify-between text-xs tracking-wider">
                  <span className={clsx(active ? "text-white" : "text-white/40")}>{track.name}</span>
                  <span className="text-white/30 font-dmmono">{vol}%</span>
                </div>
                
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={vol}
                  onChange={(e) => handleVolumeChange(track.id, parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-full appearance-none outline-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:scale-125 transition-all"
                  style={{
                    background: `linear-gradient(to right, ${track.color} ${vol}%, rgba(255,255,255,0.1) ${vol}%)`
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
