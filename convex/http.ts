import { httpRouter } from "convex/server"
import { httpAction } from "./_generated/server"
import { internal } from "./_generated/api"

const http = httpRouter()

// The browser calls these endpoints from the Vite dev server, a different
// origin than the Convex `.site` domain, so every response needs CORS headers.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  })
}

function emptyResponse(status: number) {
  return new Response(null, { status, headers: corsHeaders })
}

const HOUSEHOLD_NAME_PATTERN = /^[\da-z._-]+$/

http.route({
  path: "/households",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const households = await ctx.runQuery(internal.households.list, {})
    return jsonResponse(200, { households })
  }),
})

http.route({
  path: "/households",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return jsonResponse(400, { error: "Request body must be valid JSON." })
    }

    const name =
      typeof body === "object" && body !== null && "name" in body
        ? (body as { name: unknown }).name
        : undefined
    if (typeof name !== "string" || name.trim() === "") {
      return jsonResponse(400, { error: "`name` must be a non-empty string." })
    }

    const trimmedName = name.trim()
    if (!HOUSEHOLD_NAME_PATTERN.test(trimmedName)) {
      return jsonResponse(400, {
        error: "`name` must contain only lowercase letters, digits, `.`, `-` and `_`.",
      })
    }

    const household = await ctx.runMutation(internal.households.create, {
      name: trimmedName,
    })
    return jsonResponse(201, { household })
  }),
})

http.route({
  path: "/households",
  method: "OPTIONS",
  handler: httpAction(async () => {
    return emptyResponse(204)
  }),
})

export default http
