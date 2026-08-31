import { useState, type FormEvent } from "react"
import { useSWRConfig } from "swr"
import { createHousehold, householdsKey, missingSiteUrlMessage } from "./households"

export default function AddHousehold() {
  const { mutate } = useSWRConfig()
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (householdsKey === null) {
    return <div className="alert alert-error">{missingSiteUrlMessage}</div>
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed === "" || householdsKey === null) return

    setIsSubmitting(true)
    setError(null)
    try {
      await createHousehold(householdsKey, trimmed)
      setName("")
      await mutate(householdsKey)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add household.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="join w-full">
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Household name"
          aria-label="Household name"
          className="input join-item w-full"
          disabled={isSubmitting}
        />
        <button
          type="submit"
          className="btn btn-primary join-item"
          disabled={isSubmitting || name.trim() === ""}
        >
          {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : "Add"}
        </button>
      </div>
      {error !== null && <div className="alert alert-error">{error}</div>}
    </form>
  )
}
