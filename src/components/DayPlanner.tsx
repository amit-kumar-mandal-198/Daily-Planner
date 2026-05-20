import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Check, X, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import { useStore, TaskCategory, TaskPriority } from '../store/StoreContext'
import { format, addDays, subDays, isSameDay } from 'date-fns'

const timeSlots = [
  '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
  '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM', '10:00 PM'
]

const categories: TaskCategory[] = ['Work', 'Personal', 'Health', 'Creative', 'Other']

export function DayPlanner() {
  const { tasks, addTask, toggleTask, deleteTask, updateTaskTime } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isAdding, setIsAdding] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskTime, setNewTaskTime] = useState('09:00 AM')
  const [newTaskCategory, setNewTaskCategory] = useState<TaskCategory>('Work')
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('Medium')

  const dateStr = format(currentDate, 'yyyy-MM-dd')
  const todaysTasks = tasks.filter(t => t.date === dateStr)

  const handlePrevDay = () => setCurrentDate(prev => subDays(prev, 1))
  const handleNextDay = () => setCurrentDate(prev => addDays(prev, 1))
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parts = e.target.value.split('-')
    if (parts.length === 3) {
      setCurrentDate(new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])))
    }
  }

  const isToday = isSameDay(currentDate, new Date())
  const dateLabel = isToday 
    ? `Today, ${format(currentDate, 'MMM do')}`
    : format(currentDate, 'EEEE, MMM do')

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    addTask({
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      priority: newTaskPriority,
      time: newTaskTime,
      completed: false,
      date: dateStr
    })
    setNewTaskTitle('')
    setIsAdding(false)
  }

  const openAddForm = (timeStr?: string) => {
    if (timeStr) setNewTaskTime(timeStr)
    setIsAdding(true)
  }

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, time: string) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    if (id) {
      updateTaskTime(id, time)
    }
  }

  return (
    <div className="h-full flex flex-col space-y-6 relative">
      <header className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4">
        <div>
          <h2 className="text-3xl font-serif text-forest">Today's Canvas</h2>
          <p className="text-sage-600">Plan your day with intention.</p>
          
          {/* Date Navigator */}
          <div className="flex items-center gap-2 mt-4 bg-white/50 border border-sage-200 px-2 py-1.5 rounded-2xl w-fit shadow-sm">
            <button onClick={handlePrevDay} className="p-1.5 rounded-full hover:bg-white text-sage-600 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <div className="relative px-2 flex items-center justify-center min-w-[120px]">
              <span className="text-forest font-medium text-sm">
                {dateLabel}
              </span>
              <input 
                type="date" 
                value={dateStr}
                onChange={handleDateChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <button onClick={handleNextDay} className="p-1.5 rounded-full hover:bg-white text-sage-600 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <button onClick={() => openAddForm()} className="bg-forest text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-forest/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-forest/20 transition-all duration-300 w-full md:w-auto justify-center">
          <Plus className="w-4 h-4" />
          <span className="inline font-medium">Add Task</span>
        </button>
      </header>

      <div className="flex-1 bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-sage-200/40 rounded-3xl p-4 md:p-8 overflow-y-auto custom-scrollbar relative">
        {todaysTasks.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="w-24 h-24 mb-6 rounded-full bg-sage-100 flex items-center justify-center shadow-inner"
            >
              <span className="text-4xl">🌱</span>
            </motion.div>
            <motion.h3 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="text-2xl font-serif text-forest mb-3"
            >
              A beautifully blank canvas
            </motion.h3>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="text-sage-600 mb-8 max-w-sm"
            >
              Take a deep breath. Set your intentions for the day and let's get things blooming.
            </motion.p>
            <motion.button 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              onClick={() => openAddForm()} 
              className="bg-forest text-white px-6 py-3 rounded-xl font-medium hover:bg-forest/90 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Plant your first task
            </motion.button>
          </div>
        ) : (
          <div className="relative">
          <div className="absolute left-16 md:left-24 top-0 bottom-0 w-px bg-sage-200" />
          {timeSlots.map((time) => {
            const slotTasks = todaysTasks.filter(t => t.time === time)
            return (
              <div 
                key={time} 
                className="flex gap-4 md:gap-8 mb-8 relative transition-colors"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, time)}
              >
                <div className="w-12 md:w-16 text-right flex-shrink-0">
                  <span className="text-xs md:text-sm text-sage-500 font-medium">{time}</span>
                </div>
                <div className="absolute left-16 md:left-24 w-2 h-2 rounded-full bg-sage-300 translate-x-[-3.5px] mt-1.5 shadow-sm" />
                <div className="flex-1 space-y-3">
                  <AnimatePresence>
                    {slotTasks.map(task => (
                      <motion.div 
                        key={task.id} 
                        layout 
                        initial={{ opacity: 0, y: 10 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.95 }}
                        draggable
                        onDragStart={(e: any) => handleDragStart(e, task.id)}
                        className={clsx("group p-4 rounded-2xl border transition-all duration-300 cursor-grab active:cursor-grabbing",
                          task.completed 
                            ? "bg-sage-50/50 border-sage-200 opacity-60" 
                            : "bg-white border-transparent shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:border-sage-200"
                        )}>
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-4">
                            <button onClick={() => toggleTask(task.id)}
                              className={clsx("w-6 h-6 mt-0.5 rounded-full flex items-center justify-center border-2 transition-colors flex-shrink-0",
                                task.completed ? "bg-sage-400 border-sage-400 text-white" : "border-sage-300 text-transparent hover:border-sage-400"
                              )}>
                              <Check className="w-3 h-3" />
                            </button>
                            <div>
                              <p className={clsx("font-medium transition-all duration-300", task.completed ? "text-sage-500 line-through" : "text-sage-800")}>{task.title}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className={clsx("text-xs px-2 py-0.5 rounded-full",
                                  task.priority === 'High' ? 'bg-rose-100 text-rose-700' :
                                  task.priority === 'Medium' ? 'bg-peach-100 text-peach-700' : 'bg-sage-100 text-sage-600'
                                )}>{task.priority}</span>
                                <span className="text-xs text-sage-500">{task.category}</span>
                              </div>
                            </div>
                          </div>
                          <button onClick={() => deleteTask(task.id)} className="text-sage-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {slotTasks.length === 0 && (
                    <div className="h-8 group flex items-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                      <button onClick={() => openAddForm(time)} className="flex items-center gap-2 text-xs text-sage-400 hover:text-sage-600">
                        <Plus className="w-3 h-3" /> Add here
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-forest/20 backdrop-blur-sm" onClick={() => setIsAdding(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="glass-panel w-full max-w-md p-6 rounded-3xl relative z-10 shadow-2xl bg-white/90">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-serif text-forest">New Task</h3>
                <button onClick={() => setIsAdding(false)} className="text-sage-400 hover:text-sage-700"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-sage-700 mb-1">Task Title</label>
                  <input autoFocus type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-sage-200 bg-white focus:outline-none focus:ring-2 focus:ring-sage-400" placeholder="e.g. Morning Workout" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sage-700 mb-1">Time Slot</label>
                    <select value={newTaskTime} onChange={(e) => setNewTaskTime(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-sage-200 bg-white focus:outline-none focus:ring-2 focus:ring-sage-400">
                      {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sage-700 mb-1">Category</label>
                    <select value={newTaskCategory} onChange={(e) => setNewTaskCategory(e.target.value as TaskCategory)} className="w-full px-4 py-2 rounded-xl border border-sage-200 bg-white focus:outline-none focus:ring-2 focus:ring-sage-400">
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-sage-700 mb-2">Priority</label>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High'] as TaskPriority[]).map(p => (
                      <button key={p} type="button" onClick={() => setNewTaskPriority(p)}
                        className={clsx("flex-1 py-2 rounded-xl text-sm font-medium transition-colors border",
                          newTaskPriority === p
                            ? p === 'High' ? "bg-rose-100 border-rose-200 text-rose-700"
                            : p === 'Medium' ? "bg-peach-100 border-peach-200 text-peach-700"
                            : "bg-sage-200 border-sage-300 text-sage-800"
                            : "bg-white border-sage-100 text-sage-500 hover:bg-sage-50"
                        )}>{p}</button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="w-full py-3 mt-4 bg-forest text-white rounded-xl font-medium hover:bg-forest/90 transition-colors shadow-sm">Create Task</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
