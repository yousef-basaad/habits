import { format } from "date-fns"

const habitDateFormat = "yyyy-MM-dd"

export function formatHabitDate(date: Date) {
  return format(date, habitDateFormat)
}

export function getCompletionKey(habitId: string, date: Date) {
  return `${habitId}-${formatHabitDate(date)}`
}
