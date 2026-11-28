import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { getMenu, getPages, getSite } from './api'
import Header from './components/Header'
import Footer from './components/Footer'
import DynamicPage from './pages/DynamicPage'
import HomeTemplate from './pages/HomeTemplate'
import NotFound from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }) }, [pathname])
  return null
}

export default function App() {
  const [site, setSite] = useState(null)
  const [menu, setMenu] = useState([])
  const [pages, setPages] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getSite(), getMenu(), getPages()])
      .then(([s, m, p]) => { setSite(s); setMenu(m); setPages(p) })
      .catch((e) => setError(e.message))
  }, [])

  if (error) {
    return (
      <div className="finix-fatal">
        <h1>Unable to load site data</h1>
        <p>{error}</p>
        <p>Make sure the FastAPI backend is running at the configured VITE_API_URL.</p>
      </div>
    )
  }

  if (!site) return <div className="finix-loading">Loading MECHCI…</div>

  return (
    <>
      <ScrollToTop />
      <Header site={site} menu={menu} />
      <Routes>
        <Route path="/" element={<HomeTemplate />} />
        {pages.filter((p) => p.slug !== 'home').map((p) => (
          <Route key={p.id} path={p.path} element={<DynamicPage slug={p.slug} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer site={site} pages={pages} />
      <button className="finix-scrolltop" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top">
        <i className="icofont-rounded-up" />
      </button>
      <Toaster position="top-center" />
    </>
  )
}
