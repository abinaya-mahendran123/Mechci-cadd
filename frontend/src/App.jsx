import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { getPages, getSite } from './api'
import Header from './components/Header'
import Footer from './components/Footer'
import DynamicPage from './pages/DynamicPage'
import HomeTemplate from './pages/HomeTemplate'
import NotFound from './pages/NotFound'
import { mainMenu } from './data'
import {
  AboutUsPage,
  ContactUsPage,
  ClientsPage,
  StaffingPage,
  ResumePage,
  ServiceDetailPage,
} from './pages/ContentPages'

const FALLBACK_PAGES = [
  { id: 1, slug: 'about-us', title: 'About Us', path: '/about-us/' },
  { id: 2, slug: 'services', title: 'Services', path: '/services/' },
  { id: 3, slug: 'contact-us', title: 'Contact Us', path: '/contact-us/' },
  { id: 4, slug: 'our-clients', title: 'Our Clients', path: '/our-clients/' },
  { id: 5, slug: 'solutions', title: 'Solutions', path: '/solutions/' },
  { id: 6, slug: 'resume', title: 'Careers', path: '/resume/' },
  { id: 7, slug: 'process-engineering', title: 'Process Engineering', path: '/process-engineering/' },
  { id: 8, slug: 'piping-engineering', title: 'Piping Engineering', path: '/piping-engineering/' },
  { id: 9, slug: 'mechanical-engineering', title: 'Mechanical Engineering', path: '/mechanical-engineering/' },
  { id: 10, slug: 'civil-structural', title: 'Civil & Structural', path: '/civil-structural/' },
  { id: 11, slug: 'process-safety-hse', title: 'Process Safety (HSE)', path: '/process-safety-hse/' },
  { id: 12, slug: 'electrical', title: 'Electrical', path: '/electrical/' },
]

const SERVICE_DETAILS = {
  'feed-engineering': {
    title: 'FEED Engineering',
    text: 'Front End Engineering Design tailored to your project requirements, clarifying scope, cost and technical risk early.',
  },
  'pre-bid-engineering': {
    title: 'Pre-bid Engineering',
    text: 'Proposal support and technical bids built on sound engineering so your tenders are competitive and credible.',
  },
  'basic-engineering': {
    title: 'Basic Engineering',
    text: 'Core engineering packages and specifications that form a solid basis for detailed design and procurement.',
  },
  'process-engineering': {
    title: 'Process Engineering',
    text: 'Mechci CADD is a company specializing in Process Engineering, offering innovative solutions that enhance efficiency and performance across industries. Their services include process design, optimization, and implementation to streamline operations and ensure cost-effective production.',
  },
  'piping-engineering': {
    title: 'Piping & Pipe Line',
    text: 'Mechci CADD offers specialized Piping Engineering services, delivering efficient design, analysis, and layout solutions for various industries, ensuring optimized performance, safety, and compliance with industry standards.',
  },
  'instrumentation-telecom': {
    title: 'Instrumentation & Telecom',
    text: 'Mechci Cadd specializes in Instrumentation and Telecom services, delivering innovative solutions that enhance efficiency, reliability, and connectivity for various industries, ensuring optimal performance and seamless communication in every project.',
  },
  'technical-safety-study': {
    title: 'Technical Safety Study',
    text: 'Mechci Cadd specializes in comprehensive Technical Safety Studies, ensuring compliance with industry regulations while identifying potential hazards, enhancing operational safety, and promoting sustainable practices for various sectors.',
  },
  'mechanical-engineering': {
    title: 'Mechanical Engineering',
    text: 'Mechci CADD specializes in Mechanical Engineering services, offering cutting-edge design, analysis, and consulting solutions. Our expertise ensures optimal performance and efficiency for various engineering projects across multiple industries.',
  },
  'civil-structural': {
    title: 'Civil & Structural',
    text: 'Mechci Cadd specializes in Civil and Structural engineering services, delivering innovative design solutions, comprehensive project management, and expert consultancy to ensure high-quality construction and structural integrity for diverse projects.',
  },
  electrical: {
    title: 'Electrical',
    text: 'Mechci Cadd specializes in innovative electrical solutions, delivering exceptional design and engineering services. Our expertise ensures safety, efficiency, and reliability in every project for residential and commercial clients.',
  },
  'process-safety-hse': {
    title: 'Process Safety (HSE)',
    text: 'Mechci Cadd specializes in Process Safety and Health, Safety, and Environment (HSE) services, ensuring compliance, risk management, and sustainable practices to protect people, assets, and the environment.',
  },
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        // Wait a tick so home sections are painted before scrolling
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

export default function App() {
  const [site, setSite] = useState(null)
  const [menu, setMenu] = useState([])
  const [pages, setPages] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    // Menu always comes from frontend `mainMenu` in git, so teammates see the
    // same nav after pull. Local DB menus (old WordPress Industries/Capabilities)
    // no longer override your code changes.
    setMenu(mainMenu)
    Promise.all([getSite(), getPages()])
      .then(([s, p]) => {
        setSite(s)
        setPages(p?.length ? p : FALLBACK_PAGES)
      })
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

  const knownSlugs = new Set([
    'home', 'about-us', 'services', 'contact-us', 'our-clients', 'solutions', 'resume',
    ...Object.keys(SERVICE_DETAILS),
  ])

  return (
    <>
      <ScrollToTop />
      <Header site={site} menu={menu} />
      <Routes>
        <Route path="/" element={<HomeTemplate />} />
        <Route path="/about-us" element={<AboutUsPage />} />
        <Route path="/about-us/" element={<AboutUsPage />} />
        <Route path="/contact-us" element={<ContactUsPage site={site} />} />
        <Route path="/contact-us/" element={<ContactUsPage site={site} />} />
        <Route path="/our-clients" element={<ClientsPage />} />
        <Route path="/our-clients/" element={<ClientsPage />} />
        <Route path="/solutions" element={<StaffingPage />} />
        <Route path="/solutions/" element={<StaffingPage />} />
        <Route path="/staffing" element={<Navigate to="/solutions" replace />} />
        <Route path="/staffing/" element={<Navigate to="/solutions" replace />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/resume/" element={<ResumePage />} />
        {Object.entries(SERVICE_DETAILS).map(([slug, detail]) => (
          <Route
            key={slug}
            path={`/${slug}`}
            element={<ServiceDetailPage title={detail.title} text={detail.text} site={site} />}
          />
        ))}
        {Object.entries(SERVICE_DETAILS).map(([slug, detail]) => (
          <Route
            key={`${slug}-slash`}
            path={`/${slug}/`}
            element={<ServiceDetailPage title={detail.title} text={detail.text} site={site} />}
          />
        ))}
        {pages
          .filter((p) => p.slug !== 'home' && !knownSlugs.has(p.slug))
          .map((p) => (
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
