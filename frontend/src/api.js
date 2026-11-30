// Empty in local Vite so /api and /media go through the Vite proxy (avoids CORS/port issues).
// Set VITE_API_URL only when the API is on a different origin.
const BASE = import.meta.env.VITE_API_URL ?? ''

async function getJSON(path) {
  const response = await fetch(`${BASE}${path}`)
  if (!response.ok) throw new Error(`API ${response.status}: ${path}`)
  return response.json()
}

export const getSite = () => getJSON('/api/site')
export const getMenu = () => getJSON('/api/menus/main')
export const getPages = () => getJSON('/api/pages')
export const getPage = (slug) => getJSON(`/api/pages/${encodeURIComponent(slug)}`)

export async function postContact(payload) {
  const response = await fetch(`${BASE}/api/forms/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || 'Could not send your message')
  return data
}

export async function postResume(formData) {
  const response = await fetch(`${BASE}/api/forms/resume`, { method: 'POST', body: formData })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || 'Could not send your resume')
  return data
}
