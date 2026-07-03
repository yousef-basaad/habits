import { format, isSameDay } from "date-fns"
import { useEffect, useState, type ReactNode } from "react"
import { supabase } from "../lib/supabase"
import { HabitContext, type Habit } from "./useHabits"

type HabitProviderProps = {
  children: ReactNode
}

export function HabitProvider({ children }: HabitProviderProps) {
  const [habits, setHabits] = useState<Habit[]>([])

  useEffect(() => {
    loadHabits()
  }, [])

  async function loadHabits() {
    const { data: habitsData } = await supabase
      .from("habits")
      .select("*")

    const { data: completionsData } = await supabase
      .from("completions")
      .select("*")

    if (!habitsData) return

    const habits = habitsData.map(habit => ({
      id: habit.id,
      name: habit.name,
      completions:
        completionsData
          ?.filter(c => c.habit_id === habit.id)
          .map(c => new Date(c.completed_date)) ?? [],
    }))

    setHabits(habits)
  }

  async function addHabit(name: string) {
    const { data, error } = await supabase
      .from("habits")
      .insert({ name })
      .select()
      .single()

    if (error) {
      console.error(error)
      return
    }

    setHabits(curr => [
      ...curr,
      {
        id: data.id,
        name: data.name,
        completions: [],
      },
    ])
  }

  async function deleteHabit(id: string) {
    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", id)

    if (error) {
      console.error(error)
      return
    }

    setHabits(curr => curr.filter(h => h.id !== id))
  }

  async function toggleHabit(id: string, date: Date) {
    const habit = habits.find(h => h.id === id)

    if (!habit) return

    const alreadyDone = habit.completions.some(c => isSameDay(c, date))
    const dateString = format(date, "yyyy-MM-dd")

    if (alreadyDone) {
      await supabase
        .from("completions")
        .delete()
        .eq("habit_id", id)
        .eq("completed_date", dateString)
    } else {
      await supabase
        .from("completions")
        .insert({
          habit_id: id,
          completed_date: dateString,
        })
    }

    await loadHabits()
  }

  return (
    <HabitContext value={{ habits, addHabit, toggleHabit, deleteHabit }}>
      {children}
    </HabitContext>
  )
}
