import useSWR from "swr"

type Household = {
  _id: string
  _creationTime: number
  name: string
}

const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL as string | undefined

async function fetcher(url: string): Promise<{ households: Household[] }> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return await response.json()
}

export default function HouseholdList() {
  const { data, error, isLoading } = useSWR(siteUrl ? `${siteUrl}/households` : null, fetcher)

  if (!siteUrl) {
    return (
      <div className="alert alert-error">
        Missing VITE_CONVEX_SITE_URL. Run `npx convex dev` once to create .env.local.
      </div>
    )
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
