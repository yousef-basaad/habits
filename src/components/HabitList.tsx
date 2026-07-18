import { format, isFuture, isSameDay, subDays } from "date-fns"
import { Button } from "./Button"
import { useHabits, type Habit } from "../context/useHabits"
import { formatHabitDate, getCompletionKey } from "../lib/habitDates"

type HabitListProps = {
  visibleDates: Date[]
}

export function HabitList({ visibleDates }: HabitListProps) {
  const { clearError, errorMessage, habits, isLoading } = useHabits()

  if (isLoading) {
    return (
      <p className="text-center text-zinc-500 py-12">
        Loading habits...
      </p>
    )
  }

  return (
    <>
      {errorMessage && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg bg-red-950 px-4 py-3 text-sm text-red-200"
          role="alert"
        >
          <span>{errorMessage}</span>
          <Button
            className="shrink-0 text-xs"
            onClick={clearError}
            variant="ghost-destructive"
          >
            Dismiss
          </Button>
        </div>
      )}

      {habits.length === 0 ? (
        <p className="text-center text-zinc-500 py-12">
          No habits yet. Add one above to get started!
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {habits.map(habit => (
            <HabitItem
              key={habit.id}
              habit={habit}
              visibleDates={visibleDates}
            />
          ))}
        </div>
      )}
    </>
  )
}

type HabitItemProps = {
  habit: Habit
  visibleDates: Date[]
}

function HabitItem({ habit, visibleDates }: HabitItemProps) {
  const {
    deleteHabit,
    deletingHabitIds,
    pendingCompletionKeys,
    toggleHabit,
  } = useHabits()
  const streak = getStreak(habit.completions)
  const isDeleting = deletingHabitIds.has(habit.id)

  return (
    <div className="rounded-xl bg-zinc-800 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-3 items-center">
          <span className="font-medium">{habit.name}</span>
          {streak !== 0 && (
            <span className="text-sm text-amber-400">Streak {streak}</span>
          )}
        </div>
        <Button
          onClick={() => deleteHabit(habit.id)}
          variant="ghost-destructive"
          disabled={isDeleting}
          className="text-sm"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </Button>
      </div>
      <div className="flex gap-1.5">
        {visibleDates.map(date => {
          const completionKey = getCompletionKey(habit.id, date)
          const isCompleted = habit.completions.some(d => isSameDay(date, d))
          const isPending = pendingCompletionKeys.has(completionKey)

          return (
            <Button
              className="flex flex-1 flex-col items-center gap-0.5 rounded-lg text-xs"
              key={formatHabitDate(date)}
              disabled={isFuture(date) || isPending}
              onClick={() => toggleHabit(habit.id, date)}
              variant={isCompleted ? "primary" : "secondary"}
            >
              <span className="font-medium">{format(date, "EEE")}</span>
              <span>{format(date, "d")}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}

function getStreak(completions: Date[]) {
  const completedDays = new Set(
    completions.map(formatHabitDate)
  )

  return Array.from(
    { length: completedDays.size + 1 },
    (_, index) => formatHabitDate(subDays(new Date(), index))
  ).findIndex(day => !completedDays.has(day))
}
