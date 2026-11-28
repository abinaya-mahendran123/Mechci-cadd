import { useEffect, useState } from 'react'
import { getPage } from '../api'
import PageRenderer from '../components/PageRenderer'

export default function DynamicPage({ slug }) {
  const [page, setPage] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setPage(null)
    setError('')
    getPage(slug)
      .then((data) => {
        if (!active) return
        setPage(data)
        document.title = `${data.title} | MECHCI`
      })
      .catch((e) => { if (active) setError(e.message) })
    return () => { active = false }
  }, [slug])

  if (error) return <div className="finix-fatal"><h1>Page unavailable</h1><p>{error}</p></div>
  if (!page) return <div className="finix-loading">Loading…</div>

  return <main id="content"><PageRenderer page={page} isHome={slug === 'home'} /></main>
}
