import { isSameDay, parseISO } from "date-fns"
import { useCallback, useEffect, useState, type ReactNode } from "react"
import { formatHabitDate, getCompletionKey } from "../lib/habitDates"
import { supabase } from "../lib/supabase"
import { HabitContext, type Habit } from "./useHabits"

type HabitProviderProps = {
  children: ReactNode
}

const getHabits = async (): Promise<Habit[]> => {
  const { data: habitsData, error: habitsError } = await supabase
    .from("habits")
    .select("*")

  if (habitsError) {
    throw new Error("Could not load habits")
  }

  const { data: completionsData, error: completionsError } = await supabase
    .from("completions")
    .select("*")

  if (completionsError) {
    throw new Error("Could not load completions")
  }

  if (!habitsData) return []

  const completionsByHabitId =
    completionsData?.reduce<Record<string, Date[]>>((result, completion) => {
      const completedDate = parseISO(completion.completed_date)

      if (!result[completion.habit_id]) {
        result[completion.habit_id] = []
      }
      result[completion.habit_id].push(completedDate)

      return result
    }, {}) ?? {}

  return habitsData.map(habit => ({
    id: habit.id,
    name: habit.name,
    completions: completionsByHabitId[habit.id] ?? [],
  }))
}

export function HabitProvider({ children }: HabitProviderProps) {
  const [habits, setHabits] = useState<Habit[]>([])
  const [isAddingHabit, setIsAddingHabit] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [pendingCompletionKeys, setPendingCompletionKeys] = useState(
    () => new Set<string>(),
  )
  const [deletingHabitIds, setDeletingHabitIds] = useState(
    () => new Set<string>(),
  )

  const loadHabits = useCallback(async () => {
    const habits = await getHabits()
    setHabits(habits)
    setErrorMessage(null)
  }, [])

  useEffect(() => {
    let isMounted = true

    getHabits()
      .then(habits => {
        if (!isMounted) return

        setHabits(habits)
        setErrorMessage(null)
      })
      .catch(error => {
        if (!isMounted) return

        setErrorMessage(
          error instanceof Error ? error.message : "Could not load habits",
        )
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  async function addHabit(name: string) {
    setIsAddingHabit(true)
    setErrorMessage(null)

    try {
      const { data, error } = await supabase
        .from("habits")
        .insert({ name })
        .select()
        .single()

      if (error) {
        setErrorMessage("Could not add habit. Please try again.")
        return false
      }

      setHabits(curr => [
        ...curr,
        {
          id: data.id,
          name: data.name,
          completions: [],
        },
      ])

      return true
    } finally {
      setIsAddingHabit(false)
    }
  }

  async function deleteHabit(id: string) {
    setDeletingHabitIds(curr => new Set(curr).add(id))
    setErrorMessage(null)

    try {
      const { error } = await supabase
        .from("habits")
        .delete()
        .eq("id", id)

      if (error) {
        setErrorMessage("Could not delete habit. Please try again.")
        return
      }

      setHabits(curr => curr.filter(h => h.id !== id))
    } finally {
      setDeletingHabitIds(curr => {
        const next = new Set(curr)
        next.delete(id)
        return next
      })
    }
  }

  async function toggleHabit(id: string, date: Date) {
    const dateString = formatHabitDate(date)
    const completionKey = getCompletionKey(id, date)

    if (pendingCompletionKeys.has(completionKey)) return

    const habit = habits.find(h => h.id === id)

    if (!habit) return

    const alreadyDone = habit.completions.some(c => isSameDay(c, date))

    setPendingCompletionKeys(curr => new Set(curr).add(completionKey))
    setErrorMessage(null)

    try {
      if (alreadyDone) {
        const { error } = await supabase
          .from("completions")
          .delete()
          .eq("habit_id", id)
          .eq("completed_date", dateString)

        if (error) {
          setErrorMessage("Could not update habit. Please try again.")
          return
        }
      } else {
        const { error } = await supabase
          .from("completions")
          .insert({
            habit_id: id,
            completed_date: dateString,
          })

        if (error) {
          setErrorMessage("Could not update habit. Please try again.")
          return
        }
      }

      await loadHabits()
    } catch {
      setErrorMessage("Could not refresh habits. Please try again.")
    } finally {
      setPendingCompletionKeys(curr => {
        const next = new Set(curr)
        next.delete(completionKey)
        return next
      })
    }
  }

  function clearError() {
    setErrorMessage(null)
  }

  return (
    <HabitContext
      value={{
        habits,
        isAddingHabit,
        isLoading,
        errorMessage,
        pendingCompletionKeys,
        deletingHabitIds,
        addHabit,
        toggleHabit,
        deleteHabit,
        clearError,
      }}
    >
      {children}
    </HabitContext>
  )
}
