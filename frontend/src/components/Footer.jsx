import { Link } from 'react-router-dom'
import { services } from '../data'

const DEFAULT_QUICK = [
  { id: 'q1', slug: 'about-us', title: 'About Us', path: '/about-us/' },
  { id: 'q2', slug: 'contact-us', title: 'Contact Us', path: '/contact-us/' },
]

export default function Footer({ site, pages = [] }) {
  const quick = pages.filter((p) => ['about-us', 'contact-us'].includes(p.slug))
  const quickLinks = quick.length ? quick : DEFAULT_QUICK
  const serviceLinks = services.map((s) => ({
    id: s.id,
    title: s.title,
    path: s.btnLink || '/services/',
  }))

  return (
    <footer className="footer">
      <div className="footer-overlay" />
      <div className="footer-sec">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-6">
              <div className="footer-widget-one">
                <Link to="/" className="footer-logo">
                  <img src="/media/2024/09/Logo-removebg-preview-6.png" alt="MECHCI" />
                </Link>
                <p className="footer-about-text">
                  We are an expert energy solution provider for Power, oil, gas, Chemical, Petro chemical and renewables, focused at finding the best solutions for our clients by efficiently integrating the specialist areas of engineering, Process, risk, and delivery.
                </p>
                <div className="footer-social">
                  <ul>
                    <li><a href={site.social.facebook} target="_blank" rel="noreferrer"><i className="icofont-facebook" /></a></li>
                    <li><a href={site.social.twitter} target="_blank" rel="noreferrer"><i className="icofont-twitter" /></a></li>
                    <li><a href={site.social.linkedin} target="_blank" rel="noreferrer"><i className="icofont-linkedin" /></a></li>
                    <li><a href={site.social.instagram} target="_blank" rel="noreferrer"><i className="icofont-instagram" /></a></li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-lg-2 col-md-6">
              <div className="footer-widget-three footer-widget-menu">
                <h2>Quick Links</h2>
                <ul>
                  <li><Link to="/">Home</Link></li>
                  {quickLinks.map((p) => <li key={p.id}><Link to={p.path}>{p.title}</Link></li>)}
                </ul>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <div className="footer-widget-two footer-widget-menu">
                <h2>Services</h2>
                <ul>
                  <li><Link to="/services/">All Services</Link></li>
                  <li><Link to="/staffing/">Solutions</Link></li>
                  {serviceLinks.map((p) => <li key={p.id}><Link to={p.path}>{p.title}</Link></li>)}
                </ul>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <div className="footer-widget-four">
                <h2>Address</h2>
                {site.addresses.map((a) => (
                  <div className="footer-contact-inner" key={a.label}>
                    <div className="footer-contact-info">
                      <div className="footer-contact-info-icon"><i className="icofont-google-map" /></div>
                      <div className="footer-contact-info-text">
                        <span>{a.label}</span><span>{a.text}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="footer-contact-inner">
                  <div className="footer-contact-info">
                    <div className="footer-contact-info-icon"><i className="icofont-telephone" /></div>
                    <div className="footer-contact-info-text">
                      {site.phone.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
                    </div>
                  </div>
                </div>
                <div className="footer-contact-inner">
                  <div className="footer-contact-info">
                    <div className="footer-contact-info-icon"><i className="icofont-email" /></div>
                    <div className="footer-contact-info-text">
                      {site.email.map((e) => <a key={e} href={`mailto:${e}`}>{e}</a>)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom-sec">
        <div className="container">
          <div className="row">
            <div className="col-md-8 col-sm-12">
              <div className="copy-right"><span>Copyright © {new Date().getFullYear()} MECHCI, All Rights Reserved.</span></div>
            </div>
            <div className="col-md-4 col-sm-12">
              <div className="site-developer">
                <span><Link to="#">Term of use</Link> · <Link to="#">Privacy Policy</Link> · <Link to="#">Cookie policy</Link></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
