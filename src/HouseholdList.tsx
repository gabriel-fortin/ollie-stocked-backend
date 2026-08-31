import { useEffect, useState } from "react"

type Household = {
  _id: string
  _creationTime: number
  name: string
}

const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL as string | undefined

export default function HouseholdList() {
  const [households, setHouseholds] = useState<Household[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!siteUrl) {
      setError("Missing VITE_CONVEX_SITE_URL. Run `npx convex dev` once to create .env.local.")
      return
    }

    const controller = new AbortController()

    async function loadHouseholds() {
      try {
        const response = await fetch(`${siteUrl}/households`, {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        const body = (await response.json()) as { households: Household[] }
        setHouseholds(body.households)
      } catch (e) {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : "Failed to load households.")
      }
    }

    void loadHouseholds()
    return () => controller.abort()
  }, [])

  if (error !== null) {
    return <div className="alert alert-error">{error}</div>
  }

  if (households === null) {
    return <span className="loading loading-spinner" />
  }

  if (households.length === 0) {
    return <p className="text-base-content/60">No households yet.</p>
  }

  return (
    <ul className="list bg-base-100 rounded-box shadow">
      {households.map((household) => (
        <li key={household._id} className="list-row">
          <span>{household.name}</span>
        </li>
      ))}
    </ul>
  )
}
