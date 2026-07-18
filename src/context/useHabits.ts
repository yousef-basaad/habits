import { createContext, useContext } from "react"

export type Habit = { id: string; name: string; completions: Date[] }

type Context = {
  habits: Habit[]
  isAddingHabit: boolean
  isLoading: boolean
  errorMessage: string | null
  pendingCompletionKeys: Set<string>
  deletingHabitIds: Set<string>
  addHabit: (name: string) => Promise<boolean>
  deleteHabit: (id: string) => Promise<void>
  toggleHabit: (id: string, date: Date) => Promise<void>
  clearError: () => void
}

export const HabitContext = createContext<null | Context>(null)

export function useHabits() {
  const habitContext = useContext(HabitContext)
  if (habitContext == null) throw new Error("Null context")

  return habitContext
}
