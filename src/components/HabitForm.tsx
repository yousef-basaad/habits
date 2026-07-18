import { useState, type SubmitEvent } from "react"
import { Button } from "./Button"
import { useHabits } from "../context/useHabits"

export function HabitForm() {
  const [name, setName] = useState("")
  const { addHabit, isAddingHabit } = useHabits()

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()

    const habitName = name.trim()
    if (habitName === "") return

    const habitAdded = await addHabit(habitName)
    if (habitAdded) setName("")
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <input
        aria-label="Habit name"
        value={name}
        onChange={e => setName(e.target.value)}
        className="flex-1 rounded-lg bg-zinc-800 px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        placeholder="New habit..."
      />
      <Button
        type="submit"
        disabled={name.trim() === "" || isAddingHabit}
        className="rounded-lg px-4 py-2 font-medium"
      >
        {isAddingHabit ? "Adding..." : "Add Habit"}
      </Button>
    </form>
  )
}
