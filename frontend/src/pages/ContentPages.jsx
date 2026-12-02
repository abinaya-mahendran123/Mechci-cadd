import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { PageHeading } from '../components/Shared'
import {
  AboutIntroSection,
  HowWeWorkSection,
  AboutWhyChooseUsSection,
  AboutExpertiseSection,
  AboutStandardsSection,
  ServicePageGrid,
  WhatWeDoGrid,
  SolutionsSection,
  WhyChooseUs,
  TeamSection,
  TestimonialsSection,
  Partners,
  CallToAction,
} from '../components/Sections'
import { aboutTabs, serviceBodies, serviceDetailsInfo, serviceHighlights, services } from '../data'
import { ContactFillForm } from '../components/QuoteForm'
import { postContact, postResume } from '../api'

export function AboutUsPage() {
  return (
    <main id="content">
      <PageHeading pageTitle="About Us" bannerImage="/media/2024/10/oil-refinery-twilight-with-reflection-1-scaled.jpg" />
      <AboutIntroSection />
      <HowWeWorkSection />
      <AboutWhyChooseUsSection />
      <AboutExpertiseSection />
      <AboutStandardsSection />
    </main>
  )
}

export function ServicesPage() {
  return (
    <main id="content">
      <PageHeading pageTitle="Our Services" />
      <ServicePageGrid />
      <WhatWeDoGrid />
      <CallToAction />
    </main>
  )
}

function ServiceSidebarForm() {
  const empty = { name: '', email: '', message: '' }
  const [values, setValues] = useState(empty)
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await postContact({ ...values, phone: '', subject: 'Service enquiry' })
      toast.success('Thanks for your message')
      setValues(empty)
      e.target.reset()
    } catch (err) {
      toast.error(err.message || 'Could not send your message')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="service-sidebar-form">
      <h2>Get in Touch</h2>
      <p>Get in touch with Mechci for expert energy solutions tailored to power, oil, oil &amp; gas, renewables.</p>
      <form onSubmit={submit}>
        <label htmlFor="sidebar-name">Name</label>
        <div className="single-input-field"><input id="sidebar-name" type="text" placeholder="Your Name" value={values.name} onChange={set('name')} required /></div>
        <label htmlFor="sidebar-email">Email</label>
        <div className="single-input-field"><input id="sidebar-email" type="email" placeholder="Your Email" value={values.email} onChange={set('email')} required /></div>
        <label htmlFor="sidebar-message">Message</label>
        <div className="single-input-field"><textarea id="sidebar-message" placeholder="Message" value={values.message} onChange={set('message')} required /></div>
        <button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Sending…' : 'Submit'}</button>
      </form>
    </div>
  )
}

function ServiceHelpBox({ site }) {
  const phones = site?.phone?.length ? site.phone : ['+91 44 4795 4160', '+91 97898 59050']
  const primary = phones[0] || '+91 44 4795 4160'
  return (
    <div className="service-help-box">
      <h2>Need more help?</h2>
      <p>Reach out to Mechci for integrated engineering solutions across power, Oil &amp; Gas, renewables industries.</p>
      <div className="service-help-item">
        <span className="service-help-icon"><i className="icofont-telephone" /></span>
        <div><span>Call Us</span><a href={`tel:${primary.replace(/\s/g, '')}`}>{primary}</a></div>
      </div>
      <div className="service-help-item">
        <span className="service-help-icon"><i className="icofont-telephone" /></span>
        <div><span>Get in Touch</span><Link to="/contact-us/">Go to Contact Us</Link></div>
      </div>
    </div>
  )
}

export function ServiceDetailPage({ title, text, site }) {
  const service = services.find((s) => s.title === title) || services[0]
  const others = services.filter((s) => s.id !== service.id)
  const body = serviceBodies[title] || serviceBodies[service.title]
  const points = body?.points || []
  const sidePoints = points.slice(0, 6)
  const morePoints = points.slice(6)
  const imageDominant = points.length > 0 && points.length <= 10
  const relatedPoints = (title === 'Process Engineering' || service.title === 'Process Engineering')
    ? serviceDetailsInfo
    : (serviceHighlights[title] || serviceHighlights[service.title] || serviceDetailsInfo)

  return (
    <main id="content">
      <PageHeading pageTitle={title} />
      <section className="service-details-page pt-100 pb-100">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-12">
              <aside className="sidebar">
                <div className="service-cat-widget">
                  <h2 className="widget-title">Service Category</h2>
                  <ul>
                    {others.map((s) => <li key={s.id}><Link to={s.btnLink || '/services/'}>{s.title}</Link></li>)}
                  </ul>
                </div>
                <div className="brochures-widget">
                  <h2 className="widget-title">Brochure</h2>
                  <ul>
                    <li><Link to="#"><i className="icofont-file-pdf me-2" /> Download.Pdf<span><i className="icofont-download-alt" /></span></Link></li>
                  </ul>
                </div>
                <ServiceSidebarForm />
                <ServiceHelpBox site={site} />
              </aside>
            </div>
            <div className="col-lg-8 col-md-12">
              <div className="service-details service-details-animated about-desc-justify">
                {body ? (
                  <>
                    <h2 className="svc-anim" style={{ '--svc-delay': '0ms' }}>{body.heading || title}</h2>
                    {body.paragraphs.map((p, idx) => (
                      <p className="svc-anim" style={{ '--svc-delay': `${(idx + 1) * 120}ms` }} key={p.slice(0, 40)}>{p}</p>
                    ))}
                    <div className={`service-feature-layout${imageDominant ? ' service-feature-layout--image-dominant' : ''}`}>
                      {body.diagram && (
                        <div className="service-feature-diagram svc-anim" style={{ '--svc-delay': '360ms' }}>
                          <img src={body.diagram} alt={`${title} process diagram`} />
                        </div>
                      )}
                      <ul className="service-check-list">
                        {sidePoints.map((point, idx) => (
                          <li className="svc-anim" style={{ '--svc-delay': `${480 + idx * 90}ms` }} key={point.slice(0, 48)}>
                            <span className="service-check-icon"><i className="icofont-check-alt" /></span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {morePoints.length > 0 && (
                      <ul className="service-check-list service-check-list-full">
                        {morePoints.map((point, idx) => (
                          <li className="svc-anim" style={{ '--svc-delay': `${1020 + idx * 90}ms` }} key={point.slice(0, 48)}>
                            <span className="service-check-icon"><i className="icofont-check-alt" /></span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="related-service">
                      <div className="row">
                        {relatedPoints.slice(0, 4).map((item, idx) => (
                          <div
                            className="col-6 related-service-inner svc-anim"
                            style={{ '--svc-delay': `${1800 + idx * 100}ms` }}
                            key={item.id || item.title}
                          >
                            <div className="media">
                              <div className="media-left"><div className="service_icon"><i className={item.icon} /></div></div>
                              <div className="media-body">
                                <h2>{item.title}</h2>
                                <p>{item.text}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="service-details-thumb"><img src={service.image} alt={title} /></div>
                    <h2>{title}</h2>
                    <p>{text || service.text}</p>
                    <p>
                      MECHCI delivers multi-disciplinary engineering support across oil and gas, chemical,
                      petrochemical, fertilizer and power projects. Our teams combine process knowledge,
                      design standards and project discipline to produce clear, constructible deliverables.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export function ClientsPage() {
  return (
    <main id="content">
      <PageHeading pageTitle="Our Clients" />
      <TestimonialsSection />
      <Partners />
      <CallToAction />
    </main>
  )
}

export function StaffingPage() {
  return (
    <main id="content">
      <PageHeading
        pageTitle="Solution"
        bannerImage="/media/2024/09/two-architects-working-discussing-data-with-laptop-blueprint-architectural-proj_35681-230.jpg"
      />
      <SolutionsSection />
    </main>
  )
}

const contactBoxes = [
  {
    id: 'registered',
    icon: 'icofont-google-map',
    title: 'Registered Office:',
    lines: [
      "#26/2, Taylor's Estate, second Street, Kodambakkam,",
      'Chennai-600 024 Tamilnadu, India.',
    ],
  },
  {
    id: 'engineering',
    icon: 'icofont-google-map',
    title: 'Engineering Office:',
    lines: [
      'Orchid Center, Second Floor, #71 Kannappan Street, Nelson Manickam Road, Aminjikarai,',
      'Chennai-600 029. Tamilnadu, India.',
    ],
  },
  {
    id: 'phone',
    icon: 'icofont-phone',
    title: "Let's Talk",
    lines: ['+91 44 4795 4160', '+91 97898 59050'],
    links: [
      { href: 'tel:+914447954160', label: '+91 44 4795 4160' },
      { href: 'tel:+919789859050', label: '+91 97898 59050' },
    ],
  },
  {
    id: 'email',
    icon: 'icofont-envelope',
    title: 'Email us',
    lines: ['info@mechci.com', 'Ravichandran@mechci.com'],
    links: [
      { href: 'mailto:info@mechci.com', label: 'info@mechci.com' },
      { href: 'mailto:Ravichandran@mechci.com', label: 'Ravichandran@mechci.com' },
    ],
  },
]

function ContactInfoBoxes() {
  return (
    <div className="row contact-info-boxes">
      {contactBoxes.map((box) => (
        <div className="col-6" key={box.id}>
          <div className="contact-info-box">
            <div className="contact-info-box-icon"><i className={box.icon} /></div>
            <h3>{box.title}</h3>
            {(box.links || box.lines.map((line) => ({ label: line }))).map((item) => (
              item.href
                ? <p key={item.label}><a href={item.href}>{item.label}</a></p>
                : <p key={item.label}>{item.label}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ContactSocialFollow({ site }) {
  const social = site?.social || {}
  const items = [
    { href: social.facebook || '#', label: 'Facebook', icon: <i className="icofont-facebook" /> },
    {
      href: social.twitter || '#',
      label: 'X',
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-social-x">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.851L1.5 2.25h7.08l4.261 5.691L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
        </svg>
      ),
    },
    { href: social.linkedin || '#', label: 'LinkedIn', icon: <i className="icofont-linkedin" /> },
    { href: social.instagram || '#', label: 'Instagram', icon: <i className="icofont-instagram" /> },
  ]

  return (
    <div className="contact-social-follow">
      <h3>Follow Our Social Media</h3>
      <ul className="contact-social-list">
        {items.map((item) => (
          <li key={item.label}>
            <a href={item.href} target="_blank" rel="noreferrer" aria-label={item.label}>
              {item.icon}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ContactUsPage({ site }) {
  return (
    <main id="content">
      <PageHeading pageTitle="Contact Us" />
      <section className="contact-page-sec pt-100 pb-100">
        <div className="container">
          <div className="row contact-page-layout align-items-stretch">
            <div className="col-lg-6 col-md-12 contact-col-info">
              <div className="contact-left-col">
                <ContactInfoBoxes />
                <ContactSocialFollow site={site} />
              </div>
            </div>
            <div className="col-lg-6 col-md-12 contact-col-form">
              <div className="contact-right-col">
                <div className="contact-intro">
                  <span className="contact-fill-kicker">Get in Touch</span>
                  <h2>Connect Today for Energy Expertise</h2>
                  <p>Connect with us for tailored energy solutions and expert guidance in your projects today!</p>
                </div>
                <ContactFillForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export function ResumePage() {
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const form = e.target
    const data = new FormData(form)
    setBusy(true)
    try {
      await postResume(data)
      toast.success('Resume submitted successfully')
      form.reset()
    } catch (err) {
      toast.error(err.message || 'Could not send your resume')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main id="content">
      <PageHeading pageTitle="Careers / Resume" />
      <section className="contact-page-sec pt-100 pb-100">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="contact-page-form">
                <h2>Submit Your Resume</h2>
                <form onSubmit={submit}>
                  <div className="row">
                    <div className="col-md-6"><div className="single-input-field"><input name="name" type="text" placeholder="Full Name*" required /></div></div>
                    <div className="col-md-6"><div className="single-input-field"><input name="email" type="email" placeholder="Email*" required /></div></div>
                    <div className="col-md-6"><div className="single-input-field"><input name="phone" type="text" placeholder="Phone*" required /></div></div>
                    <div className="col-md-6"><div className="single-input-field"><input name="job" type="text" placeholder="Position Applied For*" required /></div></div>
                    <div className="col-md-12"><div className="single-input-field"><input name="cv" type="file" accept=".pdf,.doc,.docx" required /></div></div>
                    <div className="col-md-12 message-input"><div className="single-input-field"><textarea name="message" placeholder="Cover note" /></div></div>
                    <button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Sending…' : 'Submit Resume'}</button>
                  </div>
                </form>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="about-desc about-desc-justify">
                <h2>Join MECHCI</h2>
                <p>
                  We welcome engineers and designers who share our commitment to quality,
                  customer satisfaction and continuous improvement across energy and industrial projects.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
