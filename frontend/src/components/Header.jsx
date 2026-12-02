import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { services } from '../data'
import { QuoteModal } from './QuoteForm'

export function SocialLinks({ social }) {
  const items = [
    ['icofont-facebook', social?.facebook || '#'],
    ['icofont-twitter', social?.twitter || '#'],
    ['icofont-linkedin', social?.linkedin || '#'],
    ['icofont-instagram', social?.instagram || '#'],
  ]
  return (
    <ul>
      {items.map(([icon, href]) => (
        <li key={icon}><a href={href} target="_blank" rel="noreferrer"><i className={icon} /></a></li>
      ))}
    </ul>
  )
}

function normalizePath(path = '') {
  if (!path) return '/'
  const clean = path.split('#')[0].split('?')[0]
  if (clean === '/' || clean === '') return '/'
  return clean.endsWith('/') ? clean.slice(0, -1) : clean
}

function pathMatches(current, target) {
  if (!target) return false
  if (target === '/') return current === '/'
  return current === target || current.startsWith(`${target}/`)
}

function isMenuItemActive(item, pathname) {
  const current = normalizePath(pathname)
  const target = normalizePath(item.url)
  const children = item.children || []

  // Exact/self match for this item
  if (pathMatches(current, target)) return true

  // Parent stays active when a child route is open (e.g. Services)
  if (children.some((child) => pathMatches(current, normalizePath(child.url)))) return true

  return false
}

/* The "Services" nav item should not open its own page. Instead it scrolls
   to the services section on the current page. */
const SERVICES_SECTION_ID = 'our-services'

function isServicesItem(item) {
  return (item.label || '').toLowerCase().includes('service')
}

function scrollToServicesSection(event) {
  // Never navigate to a separate page for "Services" — scroll in place.
  event.preventDefault()
  event.stopPropagation()
  document.getElementById(SERVICES_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function MenuTree({ items, onNavigate, nested = false, pathname }) {
  const location = useLocation()
  const currentPath = pathname || location.pathname

  return (
    <ul className={nested ? 'finix-sub-menu' : 'finix-nav-list'}>
      {items.map((item) => {
        const active = isMenuItemActive(item, currentPath)
        const classes = [
          item.children?.length ? 'menu-item-has-children' : '',
          active ? 'current-menu-item active' : '',
        ].filter(Boolean).join(' ')

        return (
          <li key={item.id} className={classes || undefined}>
            <Link
              to={item.url || '/'}
              className={active ? 'active' : undefined}
              aria-current={active ? 'page' : undefined}
              onClick={(event) => {
                // Only top-level "Services" scrolls in place; dropdown children
                // and all other items keep their normal router navigation.
                if (!nested && isServicesItem(item)) scrollToServicesSection(event)
                onNavigate?.()
              }}
            >
              {item.label || 'Home'}
            </Link>
            {item.children?.length > 0 && (
              <MenuTree items={item.children} onNavigate={onNavigate} nested pathname={currentPath} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

function withServiceChildren(menu) {
  const serviceChildren = services.map((s, index) => ({
    id: `svc-${s.id || index}`,
    label: s.title,
    url: s.btnLink || '/services/',
    children: [],
  }))

  return (menu || []).map((item) => {
    const label = (item.label || '').toLowerCase()
    if (label.includes('service')) {
      return { ...item, children: serviceChildren }
    }
    return item
  })
}

export default function Header({ site, menu }) {
  const [sticky, setSticky] = useState(false)
  const [open, setOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const quoteAutoCloseRef = useRef(null)
  const navMenu = useMemo(() => withServiceChildren(menu), [menu])

  const clearQuoteTimer = () => {
    if (quoteAutoCloseRef.current) {
      window.clearTimeout(quoteAutoCloseRef.current)
      quoteAutoCloseRef.current = null
    }
  }

  const closeQuote = () => {
    clearQuoteTimer()
    setQuoteOpen(false)
  }

  const openQuote = () => {
    clearQuoteTimer()
    setQuoteOpen(true)
  }

  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Open Contact Us form popup 5s after site load; stays until user closes it
  useEffect(() => {
    quoteAutoCloseRef.current = window.setTimeout(() => {
      setQuoteOpen(true)
      quoteAutoCloseRef.current = null
    }, 5000)
    return clearQuoteTimer
  }, [])

  const close = () => setOpen(false)

  return (
    <header className="finix-header-wrap">
      <div className="header-top">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8 d-none d-lg-block">
              <div className="header-left">
                <span className="social-title me-3">Require Consultation?</span>
                <ul>
                  <li><i className="icofont-phone" /><a href="tel:+914447954160">{site.phone[0]}</a></li>
                  <li><i className="icofont-email" /><a href="mailto:info@mechci.com">{site.email[0]}</a></li>
                </ul>
              </div>
            </div>
            <div className="col-lg-4 d-none d-lg-block">
              <div className="header-right-div">
                <div className="social-profile">
                  <span className="social-title">Follow Us</span>
                  <SocialLinks social={site.social} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`hd-sec ${sticky ? 'sticky-menu' : ''}`}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-3 col-md-4 col-8">
              <div className="logo">
                <Link to="/"><img src="/media/2024/09/Logo-removebg-preview-6.png" alt="MECHCI" /></Link>
              </div>
            </div>
            <div className="col-lg-7 d-none d-lg-block">
              <div className="nav-menu">
                <nav className="main-menu">
                  <MenuTree items={navMenu} />
                </nav>
              </div>
            </div>
            <div className="col-lg-2 col-md-8 col-4 text-end">
              <div className="apply-button-area">
                <button
                  type="button"
                  className="apply-button"
                  onClick={() => {
                    openQuote()
                    close()
                  }}
                >
                  <i className="icofont-paper-plane" />Get a Quote
                </button>
              </div>
              <button className="finix-menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
                <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} />
              </button>
            </div>
          </div>
        </div>

        <div className={`finix-mobile-nav ${open ? 'is-open' : ''}`}>
          <button className="finix-mobile-close" onClick={close} aria-label="Close menu"><i className="fa-solid fa-xmark" /></button>
          <MenuTree items={navMenu} onNavigate={close} />
        </div>
      </div>
      <QuoteModal open={quoteOpen} onClose={closeQuote} />
    </header>
  )
}
