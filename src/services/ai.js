import { fb } from './firebase'

// Sends the description to /api/ai-search with the user's Firebase login token.
export async function aiSearch(query) {
  if (!fb) throw new Error('AI search needs Firebase login, which is not available in demo mode.')
  const token = await fb.getIdToken()
  if (!token) throw new Error('Please log in to use AI search.')
  const res = await fetch('/api/ai-search', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ query }) })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `AI search failed (${res.status}).`)
  return body.results || []
}
