import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { getMenu, getPages, getSite } from './api'
import Header from './components/Header'
import Footer from './components/Footer'
import DynamicPage from './pages/DynamicPage'
import HomeTemplate from './pages/HomeTemplate'
import NotFound from './pages/NotFound'
import {
  AboutUsPage,
  ServicesPage,
  ContactUsPage,
  ClientsPage,
  StaffingPage,
  ResumePage,
  ServiceDetailPage,
} from './pages/ContentPages'

const FALLBACK_MENU = [
  { id: 1, label: 'Home', url: '/', children: [] },
  { id: 2, label: 'About Us', url: '/about-us/', children: [] },
  { id: 3, label: 'Services', url: '/services/', children: [] },
  { id: 4, label: 'Our Clients', url: '/our-clients/', children: [] },
  { id: 5, label: 'Solutions', url: '/staffing/', children: [] },
  { id: 6, label: 'Careers', url: '/resume/', children: [] },
  { id: 7, label: 'Contact Us', url: '/contact-us/', children: [] },
]

const FALLBACK_PAGES = [
  { id: 1, slug: 'about-us', title: 'About Us', path: '/about-us/' },
  { id: 2, slug: 'services', title: 'Services', path: '/services/' },
  { id: 3, slug: 'contact-us', title: 'Contact Us', path: '/contact-us/' },
  { id: 4, slug: 'our-clients', title: 'Our Clients', path: '/our-clients/' },
  { id: 5, slug: 'staffing', title: 'Solutions', path: '/staffing/' },
  { id: 6, slug: 'resume', title: 'Careers', path: '/resume/' },
  { id: 7, slug: 'process-engineering', title: 'Process Engineering', path: '/process-engineering/' },
  { id: 8, slug: 'piping-engineering', title: 'Piping Engineering', path: '/piping-engineering/' },
  { id: 9, slug: 'mechanical-engineering', title: 'Mechanical Engineering', path: '/mechanical-engineering/' },
  { id: 10, slug: 'civil-structural', title: 'Civil & Structural', path: '/civil-structural/' },
  { id: 11, slug: 'process-safety-hse', title: 'Process Safety / HSE', path: '/process-safety-hse/' },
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
    text: 'Process design, simulations, PFDs/P&IDs and operating philosophies for safe, efficient plant performance.',
  },
  'piping-engineering': {
    title: 'Piping & Pipe Line',
    text: 'Piping layout, stress analysis, materials and pipeline engineering deliverables aligned with project and code requirements.',
  },
  'instrumentation-telecom': {
    title: 'Instrumentation & Telecom',
    text: 'Instrumentation, control and telecom systems that keep plants monitored and connected.',
  },
  'technical-safety-study': {
    title: 'Technical Safety Study',
    text: 'Technical safety assessments and reviews to keep facilities compliant and operable.',
  },
  'mechanical-engineering': {
    title: 'Mechanical Engineering',
    text: 'Equipment design support, datasheets and mechanical packages for rotating and static equipment.',
  },
  'civil-structural': {
    title: 'Civil & Structural',
    text: 'Civil and structural design for foundations, steel structures and plant buildings across industrial sites.',
  },
  electrical: {
    title: 'Electrical',
    text: 'Electrical power distribution, lighting, cabling and equipment specifications for industrial facilities.',
  },
  'process-safety-hse': {
    title: 'Process Safety / HSE',
    text: 'Process safety and HSE studies that identify hazards, reduce risk and support regulatory compliance.',
  },
}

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
      .then(([s, m, p]) => {
        setSite(s)
        setMenu(m?.length ? m : FALLBACK_MENU)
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
    'home', 'about-us', 'services', 'contact-us', 'our-clients', 'staffing', 'resume',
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
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/" element={<ServicesPage />} />
        <Route path="/contact-us" element={<ContactUsPage site={site} />} />
        <Route path="/contact-us/" element={<ContactUsPage site={site} />} />
        <Route path="/our-clients" element={<ClientsPage />} />
        <Route path="/our-clients/" element={<ClientsPage />} />
        <Route path="/staffing" element={<StaffingPage />} />
        <Route path="/staffing/" element={<StaffingPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/resume/" element={<ResumePage />} />
        {Object.entries(SERVICE_DETAILS).map(([slug, detail]) => (
          <Route
            key={slug}
            path={`/${slug}`}
            element={<ServiceDetailPage title={detail.title} text={detail.text} />}
          />
        ))}
        {Object.entries(SERVICE_DETAILS).map(([slug, detail]) => (
          <Route
            key={`${slug}-slash`}
            path={`/${slug}/`}
            element={<ServiceDetailPage title={detail.title} text={detail.text} />}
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
