import { addWeeks, eachDayOfInterval, endOfWeek, startOfWeek } from "date-fns"
import { useState, type ReactNode } from "react"
import { WeekContext } from "./useWeek"

type WeekProviderProps = {
  children: ReactNode
}

export function WeekProvider({ children }: WeekProviderProps) {
  const [weekOffset, setWeekOffset] = useState(0)

  const week = addWeeks(new Date(), weekOffset)
  const visibleDates = eachDayOfInterval({
    start: startOfWeek(week, { weekStartsOn: 1 }),
    end: endOfWeek(week, { weekStartsOn: 1 }),
  })

  function nextWeek() {
    setWeekOffset(offset => offset + 1)
  }

  function prevWeek() {
    setWeekOffset(offset => offset - 1)
  }

  return (
    <WeekContext value={{ visibleDates, nextWeek, prevWeek }}>
      {children}
    </WeekContext>
  )
}
