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
  CapabilitiesSection,
  CallToAction,
} from '../components/Sections'
import { aboutTabs, services } from '../data'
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

export function ServiceDetailPage({ title, text }) {
  const service = services.find((s) => s.title === title) || services[0]
  return (
    <main id="content">
      <PageHeading pageTitle={title} />
      <section className="about-us-sec pt-100 pb-100">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="about-us-img">
                <img src={service.image} alt={title} />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="about-desc about-desc-justify">
                <h1>{title}</h1>
                <p>{text || service.text}</p>
                <p>
                  MECHCI delivers multi-disciplinary engineering support across oil and gas, chemical,
                  petrochemical, fertilizer and power projects. Our teams combine process knowledge,
                  design standards and project discipline to produce clear, constructible deliverables.
                </p>
                <p>
                  From early scoping and FEED through detailed engineering and as-built documentation,
                  we help clients reduce risk, control cost and keep delivery on schedule.
                </p>
                <div className="read-more-btn"><Link to="/contact-us/">Contact Us</Link></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <CapabilitiesSection />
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
