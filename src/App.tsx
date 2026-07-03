import { HabitForm } from "./components/HabitForm"
import { HabitList } from "./components/HabitList"
import { Header } from "./components/Header"
import { HabitProvider } from "./context/HabitProvider"
import { WeekProvider } from "./context/WeekProvider"

export default function App() {
  return (
    <div className="max-w-2xl mx-auto p-4 flex flex-col gap-4">
      <HabitProvider>
        <WeekProvider>
          <Header />
          <HabitForm />
          <HabitList />
        </WeekProvider>
      </HabitProvider>
    </div>
  )
}
