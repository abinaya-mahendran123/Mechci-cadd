import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { PageHeading } from '../components/Shared'
import {
  AboutSection,
  ServicePageGrid,
  WhatWeDoGrid,
  WhyChooseUs,
  TeamSection,
  TestimonialsSection,
  Partners,
  CallToAction,
} from '../components/Sections'
import { aboutTabs, serviceBodies, serviceDetailsInfo, serviceHighlights, services } from '../data'
import { postContact, postResume } from '../api'

function JustifiedAboutCopy() {
  const about = aboutTabs[0]
  const vision = aboutTabs[1]
  const mission = aboutTabs[2]
  return (
    <section className="about-us-sec pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-md-12">
            <div className="about-desc about-desc-justify">
              <div className="sec-title"><h1>{about.title}</h1></div>
              {about.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            </div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="about-us-img">
              <img src="/media/2024/10/aerial-view-gas-oil-refinery-oil-industry-scaled.jpg" alt="MECHCI engineering" />
            </div>
          </div>
        </div>
        <div className="row mt-5">
          <div className="col-md-6">
            <div className="about-desc about-desc-justify">
              <h2>{vision.title}</h2>
              <ul className="about-points">
                {vision.points.map((point) => <li key={point.slice(0, 40)}>{point}</li>)}
              </ul>
            </div>
          </div>
          <div className="col-md-6">
            <div className="about-desc about-desc-justify">
              <h2>{mission.title}</h2>
              <ul className="about-points">
                {mission.points.map((point) => <li key={point.slice(0, 40)}>{point}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AboutUsPage() {
  return (
    <main id="content">
      <PageHeading pageTitle="About Us" />
      <JustifiedAboutCopy />
      <AboutSection />
      <WhyChooseUs />
      <TeamSection />
      <TestimonialsSection />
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
  const secondary = phones[1] || primary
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
        <div><span>Get in Touch</span><a href={`tel:${secondary.replace(/\s/g, '')}`}>{secondary}</a></div>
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
                            className="col-md-6 col-sm-12 related-service-inner svc-anim"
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
      <PageHeading pageTitle="Solutions" />
      <section className="about-us-sec pt-100 pb-70">
        <div className="container">
          <div className="about-desc about-desc-justify">
            <h1>Engineering Solutions &amp; Staffing Support</h1>
            <p>
              MECHCI provides flexible engineering solutions and specialist staffing support for
              oil and gas, chemical, petrochemical and energy projects. We help clients fill capability
              gaps quickly with experienced engineers across process, piping, mechanical, civil,
              structural, electrical and HSE disciplines.
            </p>
            <p>
              Whether you need short-term project reinforcement or longer-term design office support,
              our teams integrate with your workflows, standards and delivery milestones.
            </p>
          </div>
        </div>
      </section>
      <WhatWeDoGrid />
      <CallToAction />
    </main>
  )
}

function ContactForm({ site }) {
  const empty = { name: '', email: '', phone: '', subject: '', message: '' }
  const [values, setValues] = useState(empty)
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await postContact(values)
      toast.success('Thanks for your message')
      setValues(empty)
    } catch (err) {
      toast.error(err.message || 'Could not send your message')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="contact-page-form">
      <h2>Get in Touch</h2>
      <form onSubmit={submit}>
        <div className="row">
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="text" placeholder="Your Name*" value={values.name} onChange={set('name')} required /></div></div>
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="email" placeholder="E-mail*" value={values.email} onChange={set('email')} required /></div></div>
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="text" placeholder="Phone Number*" value={values.phone} onChange={set('phone')} required /></div></div>
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="text" placeholder="Subject*" value={values.subject} onChange={set('subject')} required /></div></div>
          <div className="col-sm-12 message-input"><div className="single-input-field"><textarea placeholder="Write Your Message*" value={values.message} onChange={set('message')} required /></div></div>
          <button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Sending…' : 'Send Now'}</button>
        </div>
      </form>
    </div>
  )
}

function ContactInfo({ site }) {
  const phone = site?.phone || []
  const email = site?.email || []
  const addresses = site?.addresses || []
  return (
    <>
      {addresses.map((a) => (
        <div className="contact-info" key={a.label}>
          <div className="contact-info-item">
            <div className="contact-info-icon"><i className="icofont-map-pins" /></div>
            <div className="contact-info-text"><h2>{a.label}</h2><span>{a.text}</span></div>
          </div>
        </div>
      ))}
      <div className="contact-info">
        <div className="contact-info-item">
          <div className="contact-info-icon"><i className="icofont-email" /></div>
          <div className="contact-info-text">
            <h2>e-mail</h2>
            {email.map((e) => <span key={e}><a href={`mailto:${e}`}>{e}</a></span>)}
          </div>
        </div>
      </div>
      <div className="contact-info">
        <div className="contact-info-item">
          <div className="contact-info-icon"><i className="icofont-telephone" /></div>
          <div className="contact-info-text">
            <h2>phone</h2>
            {phone.map((p) => <span key={p}><a href={`tel:${p.replace(/\s/g, '')}`}>{p}</a></span>)}
          </div>
        </div>
      </div>
    </>
  )
}

export function ContactUsPage({ site }) {
  return (
    <main id="content">
      <PageHeading pageTitle="Contact Us" />
      <section className="contact-page-sec pt-100 pb-100">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 col-md-12"><ContactForm site={site} /></div>
            <div className="col-lg-4 col-md-12"><ContactInfo site={site} /></div>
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
