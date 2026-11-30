import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { services } from '../data'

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

function MenuTree({ items, onNavigate, nested = false }) {
  return (
    <ul className={nested ? 'finix-sub-menu' : 'finix-nav-list'}>
      {items.map((item) => (
        <li key={item.id} className={item.children?.length ? 'menu-item-has-children' : ''}>
          <Link to={item.url} onClick={onNavigate}>{item.label || 'Home'}</Link>
          {item.children?.length > 0 && (
            <MenuTree items={item.children} onNavigate={onNavigate} nested />
          )}
        </li>
      ))}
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
  const navMenu = useMemo(() => withServiceChildren(menu), [menu])

  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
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
                <Link className="apply-button" to="/contact-us/"><i className="icofont-paper-plane" />Get a Quote</Link>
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
    </header>
  )
}
