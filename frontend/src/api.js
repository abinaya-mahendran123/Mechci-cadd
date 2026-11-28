const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'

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
