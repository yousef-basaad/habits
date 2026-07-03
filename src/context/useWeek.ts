import { createContext, useContext } from "react"

export type WeekContextValue = {
  visibleDates: Date[]
  nextWeek: () => void
  prevWeek: () => void
}

export const WeekContext = createContext<WeekContextValue | null>(null)

export function useWeek() {
  const weekContext = useContext(WeekContext)
  if (weekContext == null) {
    throw new Error("useWeek must be used inside WeekProvider")
  }

  return weekContext
}
