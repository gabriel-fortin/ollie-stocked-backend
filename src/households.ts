export type Household = {
  _id: string
  _creationTime: number
  name: string
}

const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL as string | undefined

// Shared SWR key, so adding a household can revalidate the list. `null` disables
// fetching when the deployment URL is missing.
export const householdsKey = siteUrl ? `${siteUrl}/households` : null

export const missingSiteUrlMessage =
  "Missing VITE_CONVEX_SITE_URL. Run `npx convex dev` once to create .env.local."

async function errorMessageFor(response: Response) {
  const body: unknown = await response.json().catch(() => null)
  if (typeof body === "object" && body !== null && "error" in body) {
    const error = (body as { error: unknown }).error
    if (typeof error === "string") return error
  }
  return `Request failed with status ${response.status}`
}

export async function getHouseholdsList(url: string): Promise<{ households: Household[] }> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(await errorMessageFor(response))
  }
  return await response.json()
}

export async function createHousehold(url: string, name: string): Promise<Household> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  })
  if (!response.ok) {
    throw new Error(await errorMessageFor(response))
  }
  const body = (await response.json()) as { household: Household }
  return body.household
}
