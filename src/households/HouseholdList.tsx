import useSWR from "swr"
import { getHouseholdsList, householdsKey, missingSiteUrlMessage } from "./households"

export default function HouseholdList() {
  const { data, error, isLoading } = useSWR(householdsKey, getHouseholdsList)

  if (householdsKey === null) {
    return <div className="alert alert-error">{missingSiteUrlMessage}</div>
  }

  if (error) {
    return (
      <div className="alert alert-error">
        {error instanceof Error ? error.message : "Failed to load households."}
      </div>
    )
  }

  if (isLoading || data === undefined) {
    return <span className="loading loading-spinner" />
  }

  if (data.households.length === 0) {
    return <p className="text-base-content/60">No households yet.</p>
  }

  return (
    <ul className="list bg-base-100 rounded-box shadow">
      {data.households.map((household) => (
        <li key={household._id} className="list-row">
          <span>{household.name}</span>
        </li>
      ))}
    </ul>
  )
}
