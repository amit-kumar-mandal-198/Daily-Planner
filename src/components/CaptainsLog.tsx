import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, Send, X } from 'lucide-react'

interface CaptainsLogProps {
  isOpen: boolean
  onClose: () => void
}

export function CaptainsLog({ isOpen, onClose }: CaptainsLogProps) {
  const [typedText, setTypedText] = useState('')
  const [isTyping, setIsTyping] = useState(true)
  const [entry, setEntry] = useState('')
  const [saved, setSaved] = useState(false)
  
  const promptText = "LOG ENTRY [DAY 46]: What did you conquer today?"

  useEffect(() => {
    if (isOpen) {
      setTypedText('')
      setIsTyping(true)
      setSaved(false)
      setEntry('')
      
      let i = 0
      const interval = setInterval(() => {
        setTypedText(promptText.slice(0, i))
        i++
        if (i > promptText.length) {
          clearInterval(interval)
          setIsTyping(false)
        }
      }, 50)
      
      return () => clearInterval(interval)
    }
  }, [isOpen])

  const handleSave = () => {
    if (!entry.trim()) return
    setSaved(true)
    setTimeout(() => {
      onClose()
    }, 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-void/90 backdrop-blur-md" 
            onClick={onClose} 
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }} 
            className="w-full max-w-2xl bg-[#0a0f0d] border border-[#00ff41]/30 rounded-xl relative z-10 shadow-[0_0_50px_rgba(0,255,65,0.1)] overflow-hidden font-dmmono text-[#00ff41]"
          >
            {/* Header */}
            <div className="bg-[#00ff41]/10 px-4 py-2 border-b border-[#00ff41]/30 flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm tracking-widest uppercase">
                <Terminal className="w-4 h-4" />
                <span>SYS.LOG_TERMINAL</span>
              </div>
              <button onClick={onClose} className="hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              {/* Prompt */}
              <div className="text-lg">
                <span className="text-[#00ff41]">{typedText}</span>
                {isTyping && <span className="w-2 h-5 bg-[#00ff41] inline-block ml-1 animate-pulse" />}
              </div>

              {/* Input */}
              <AnimatePresence>
                {!isTyping && !saved && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="relative"
                  >
                    <textarea 
                      autoFocus
                      value={entry}
                      onChange={(e) => setEntry(e.target.value)}
                      className="w-full h-40 bg-transparent border border-[#00ff41]/30 rounded-lg p-4 text-[#00ff41] focus:outline-none focus:border-[#00ff41] focus:shadow-[0_0_15px_rgba(0,255,65,0.2)] resize-none"
                      placeholder="Enter log data..."
                      spellCheck="false"
                    />
                    <div className="flex justify-end mt-4">
                      <button 
                        onClick={handleSave}
                        className="flex items-center gap-2 px-6 py-2 bg-[#00ff41]/10 border border-[#00ff41]/50 hover:bg-[#00ff41] hover:text-black transition-all uppercase tracking-widest text-sm font-bold"
                      >
                        <Send className="w-4 h-4" /> Transmit
                      </button>
                    </div>
                  </motion.div>
                )}
                
                {saved && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="text-2xl font-bold mb-2">TRANSMISSION SUCCESSFUL</div>
                    <div className="text-sm opacity-70">Log entry securely archived in memory banks.</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Scanline overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(transparent_50%,rgba(0,0,0,1)_50%)] bg-[length:100%_4px]" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
