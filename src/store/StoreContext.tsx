import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

export type TaskCategory = 'Work' | 'Personal' | 'Health' | 'Creative' | 'Other'
export type TaskPriority = 'Low' | 'Medium' | 'High'

export type Task = {
  id: string
  title: string
  category: TaskCategory
  priority: TaskPriority
  time: string
  completed: boolean
  date: string
  notes?: string
}

export type DaySummary = {
  date: string
  mood: string
  completedTasks: number
  totalTasks: number
}

export type Habit = {
  id: string
  name: string
  // Keys are date strings like '2026-05-20', values are true/false
  completions: Record<string, boolean>
}

interface StoreContextType {
  tasks: Task[]
  addTask: (task: Omit<Task, 'id'>) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  updateTaskTime: (id: string, time: string) => void
  daySummaries: Record<string, DaySummary>
  setDayMood: (date: string, mood: string) => void
  isHyperFocus: boolean
  setIsHyperFocus: (value: boolean) => void
  habits: Habit[]
  addHabit: (name: string) => void
  deleteHabit: (id: string) => void
  toggleHabitDay: (habitId: string, dateStr: string) => void
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('daybloom_tasks')
    return saved ? JSON.parse(saved) : []
  })

  const [daySummaries, setDaySummaries] = useState<Record<string, DaySummary>>(() => {
    const saved = localStorage.getItem('daybloom_summaries')
    return saved ? JSON.parse(saved) : {}
  })

  const [isHyperFocus, setIsHyperFocus] = useState(false)

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('daybloom_habits')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('daybloom_tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('daybloom_summaries', JSON.stringify(daySummaries))
  }, [daySummaries])

  useEffect(() => {
    localStorage.setItem('daybloom_habits', JSON.stringify(habits))
  }, [habits])

  const addTask = (task: Omit<Task, 'id'>) => {
    const newTask: Task = { ...task, id: Date.now().toString() }
    setTasks((prev) => [...prev, newTask])
  }

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const updateTaskTime = (id: string, time: string) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, time } : t))
  }

  const addHabit = (name: string) => {
    setHabits((prev) => [...prev, { id: Date.now().toString(), name, completions: {} }])
  }

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id))
  }

  const toggleHabitDay = (habitId: string, dateStr: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? { ...h, completions: { ...h.completions, [dateStr]: !h.completions[dateStr] } }
          : h
      )
    )
  }

  const setDayMood = (date: string, mood: string) => {
    setDaySummaries((prev) => ({
      ...prev,
      [date]: {
        ...prev[date],
        date,
        mood,
        completedTasks: prev[date]?.completedTasks || 0,
        totalTasks: prev[date]?.totalTasks || 0,
      },
    }))
  }

  return (
    <StoreContext.Provider
      value={{ tasks, addTask, toggleTask, deleteTask, updateTaskTime, daySummaries, setDayMood, isHyperFocus, setIsHyperFocus, habits, addHabit, deleteHabit, toggleHabitDay }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}
