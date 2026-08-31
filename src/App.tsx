import AddHousehold from "./households/AddHousehold"
import HouseholdList from "./households/HouseholdList"

export default function App() {
  return (
    <div className="flex min-h-screen justify-center bg-base-200 p-8">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-3xl font-bold">📦 Stocked</h1>
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Households</h2>
          <AddHousehold />
          <HouseholdList />
        </section>
      </div>
    </div>
  )
}
