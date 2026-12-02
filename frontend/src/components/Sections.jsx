import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react'
import { Navigation, Pagination, Autoplay, Keyboard } from 'swiper/modules'
import CountUp from 'react-countup'
import { toast } from 'react-hot-toast'
import { Fade, LoadMore, VideoModal } from './Shared'
import { SocialLinks } from './Header'
import { postContact } from '../api'
import * as D from '../data'

/* Accepts both original template filenames and full /media or http URLs. */
const imgSrc = (image, folder) => {
  if (!image) return ''
  return /^(https?:)?\/\//.test(image) || image.startsWith('/') ? image : `/img/${folder}/${image}`
}

/* ---------------- Hero ---------------- */
function SliderNav() {
  const swiper = useSwiper()
  return (
    <div className="swiper-nav-buttons">
      <button className="previous" onClick={() => swiper.slidePrev()}>Previous</button>
      <button className="next" onClick={() => swiper.slideNext()}>Next</button>
    </div>
  )
}

function HeroButton({ to, children }) {
  const target = to || '/'
  const hashMatch = target.match(/#([\w-]+)$/)
  if (hashMatch) {
    const scrollToSection = (e) => {
      e.preventDefault()
      const el = document.getElementById(hashMatch[1])
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    return <a href={target} onClick={scrollToSection}>{children}</a>
  }
  return <Link to={target}>{children}</Link>
}

export function Hero() {
  return (
    <section className="slider">
      <div className="all-slide banner-slide">
        <Swiper
          modules={[Navigation, Autoplay, Keyboard]}
          spaceBetween={50}
          slidesPerView={1}
          autoplay={{ delay: 2500, disableOnInteraction: false }}
          loop
          keyboard={{ enabled: true }}
        >
          {D.banners.map((b) => (
            <SwiperSlide key={b.id}>
              <div className="single-slide" style={{ backgroundImage: `url(${imgSrc(b.image, 'banner')})` }}>
                <div className="slider-overlay" />
                <div className="slider-wrapper">
                  <div className="slider-text">
                    <div className="slider-caption">
                      <Fade bottom><h1>{b.title}</h1></Fade>
                      <Fade top>
                        <p>{b.text}</p>
                        <ul>
                          <li><HeroButton to={b.btn1Link || '/about-us/'}>{b.btn1} <i className="icofont-long-arrow-right" /></HeroButton></li>
                          <li><HeroButton to={b.btn2Link || '/contact-us/'}>{b.btn2} <i className="icofont-long-arrow-right" /></HeroButton></li>
                        </ul>
                      </Fade>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
          <SliderNav />
        </Swiper>
      </div>
    </section>
  )
}

/* ---------------- What we do ---------------- */
function WhatWeDoItem({ item }) {
  return (
    <div className="what-we-do-single-inner">
      <div className="what-we-do-inner-icon"><i className={item.icon} /></div>
      <div className="what-we-do-inner-desc">
        <h2><span>{item.title}</span> {item.title2}</h2>
        <p>{item.text}</p>
        <Link to="/services/" className="what-we-do-button">Learn More <i className="icofont-long-arrow-right" /></Link>
      </div>
    </div>
  )
}

export function WhatWeDo() {
  return (
    <section className="what-we-do-crousel-sec pt-100 pb-70">
      <div className="container">
        <div className="row what-we-do-title-inner">
          <div className="col-md-6">
            <div className="what-we-do-title">
              <span className="what-we-do-subtitle">What We Do In here</span>
              <h1>We provide world best industries &amp; factorial Business Solution</h1>
            </div>
          </div>
          <div className="col-md-6">
            <div className="what-we-do-short-description">
              <p>Nibh wisi utamur no vim, ex usu posidonium temporibus. Cu cum fierent vivendum, stet accusam ad qui, mei dicta fuisset salutandi ex. Cetero mandamus eos te. Ad his eripuit ullamcorper, ei fugit mentitum definitiones ius, dolorem dissentiunt sit id. Doctus diceret pro ad, labores adipisci cum ne.</p>
            </div>
          </div>
        </div>
        <div className="row">
          {D.whatWeDo.map((item) => (
            <div className="col-md-4 col-sm-6" key={item.id}><WhatWeDoItem item={item} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- About tabs + consultation ---------------- */
export function AboutTabs() {
  return (
    <>
      <ul className="nav nav-pills mb-3 about-tab" id="pills-tab" role="tablist">
        {D.aboutTabs.map((tab, i) => (
          <li className="nav-item" role="presentation" key={tab.id}>
            <a
              className={`nav-link ${i === 0 ? 'active' : ''}`}
              id={`${tab.id}-tab`}
              data-bs-toggle="pill"
              data-bs-target={`#${tab.id}`}
              type="button"
              role="tab"
              aria-controls={tab.id}
              aria-selected={i === 0 ? 'true' : 'false'}
            >{tab.label}</a>
          </li>
        ))}
      </ul>
      <div className="tab-content" id="pills-tabContent">
        {D.aboutTabs.map((tab, i) => (
          <div
            className={`tab-pane fade ${i === 0 ? 'show active' : ''}`}
            id={tab.id}
            role="tabpanel"
            aria-labelledby={`${tab.id}-tab`}
            tabIndex="0"
            key={tab.id}
          >
            <div className="about-desc about-desc-justify">
              <h1>{tab.title}</h1>
              {tab.points?.length ? (
                <ul className="about-points">
                  {tab.points.map((point) => <li key={point.slice(0, 40)}>{point}</li>)}
                </ul>
              ) : (
                tab.paragraphs?.map((p, idx) => <p key={idx}>{p}</p>)
              )}
              {tab.label === 'About' && <Link to="/about-us/">Read More</Link>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function ConsultationForm() {
  const empty = { name: '', email: '', phone: '', subject: '', message: '' }
  const [values, setValues] = useState(empty)
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await postContact(values)
      toast.success('Thanks for Your Message')
      setValues(empty)
      e.target.reset()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="about-us-contact">
      <div className="about-us-contact-title">
        <h1>Free Consultation</h1>
        <div className="contact-title-border" />
      </div>
      <form onSubmit={submit}>
        <div className="contact-field">
          <div className="single-input-field"><input type="text" placeholder="Name" name="name" autoComplete="off" value={values.name} onChange={set('name')} required /></div>
          <div className="single-input-field"><input type="email" placeholder="Email" name="email" autoComplete="off" value={values.email} onChange={set('email')} required /></div>
          <div className="single-input-field"><input type="tel" placeholder="Phone No" name="phone" autoComplete="off" value={values.phone} onChange={set('phone')} required /></div>
          <div className="single-input-field"><input type="text" placeholder="Subject" name="subject" autoComplete="off" value={values.subject} onChange={set('subject')} required /></div>
          <div className="single-input-field mt-3"><textarea placeholder="Message" name="message" autoComplete="off" value={values.message} onChange={set('message')} required /></div>
          <div className="single-input-fields-button"><button type="submit" className="submit-btn" disabled={busy}>{busy ? 'Sending…' : 'submit now'}</button></div>
        </div>
      </form>
    </div>
  )
}

export function AboutSection() {
  return (
    <section className="about-sec pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-md-12 col-lg-8"><div className="about-us-v2"><AboutTabs /></div></div>
          <div className="col-md-12 col-lg-4"><ConsultationForm /></div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Sector we serve ---------------- */
export function SectorSection() {
  const sector = D.sectorWeServe
  return (
    <section className="sector-sec pt-100 pb-100">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6">
            <div className="sector-copy">
              <h1>{sector.title}</h1>
              <p className="sector-subtitle">{sector.subtitle}</p>
              <ul className="sector-list">
                {sector.items.map((item) => (
                  <li key={item}><i className="icofont-check" />{item}</li>
                ))}
              </ul>
              <Link to={sector.buttonLink} className="submit-btn sector-button">{sector.button}</Link>
            </div>
          </div>
          <div className="col-md-6">
            <div className="sector-image-wrap">
              <img src={imgSrc(sector.image, 'about')} alt="Engineers discussing a project" />
              <div className="sector-experience">
                <strong>
                  <CountUp
                    start={1}
                    end={sector.years}
                    suffix={sector.yearsSuffix}
                    duration={2.2}
                    enableScrollSpy
                    scrollSpyOnce
                    scrollSpyDelay={100}
                  />
                </strong>
                <span>{sector.yearsLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Service card + sections ---------------- */
export function ServiceCard({ service }) {
  return (
    <div className="service-item">
      <div className="inner">
        <div className="media">
          <div className="service-thumb">
            <Link to={service.btnLink || '/services/'}><img src={imgSrc(service.image, 'service')} alt="service" /></Link>
          </div>
          <div className="service-inner-text">
            <div className="media-wrap d-flex align-items-center">
              <div className="media-left me-2 mb-2"><div className="service_icon"><i className={service.icon} /></div></div>
              <div className="media-body"><h2><Link to={service.btnLink || '/services/'}>{service.title}</Link></h2></div>
            </div>
            <p>{service.text}</p>
            <Link to={service.btnLink || '/services/'} className="service-read-more">Read More</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ServicesSection() {
  return (
    <section id="our-services" className="service-sec pt-100 pb-100">
      <div className="container">
        <div className="row latest-project-title-sec">
          <div className="col-lg-12">
            <div className="latest-project-title"><span>Get Service</span><h1>Our Service</h1></div>
          </div>
        </div>
        <div className="row mb-4 mb-lg-5">
          {D.services.slice(0, 4).map((s) => (
            <div className="col-md-6 col-lg-3" key={s.id}><ServiceCard service={s} /></div>
          ))}
        </div>
        <div className="row">
          {D.services.slice(4, 8).map((s) => (
            <div className="col-md-6 col-lg-3" key={s.id}><ServiceCard service={s} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ServicePageGrid() {
  return (
    <section className="service-page-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="service-item">
            <div className="row">
              {D.services.map((s) => (
                <div className="col-lg-3 col-md-6" key={s.id}><ServiceCard service={s} /></div>
              ))}
            </div>
          </div>
          <div className="row"><div className="col-md-12"><ul className="pagination custom-pagination">
            <li className="active"><Link to="#">01</Link></li><li><Link to="#">02</Link></li><li><Link to="#">03</Link></li><li><Link to="#">04</Link></li>
          </ul></div></div>
        </div>
      </div>
    </section>
  )
}

export function WhatWeDoGrid() {
  return (
    <section className="what-we-do-crousel-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          {D.whatWeDo.map((item) => (
            <div className="col-md-4 col-sm-6" key={item.id}><WhatWeDoItem item={item} /></div>
          ))}
        </div>
        <div className="row"><div className="col-md-12"><ul className="pagination custom-pagination">
          <li className="active"><Link to="#">01</Link></li><li><Link to="#">02</Link></li><li><Link to="#">03</Link></li><li><Link to="#">04</Link></li>
        </ul></div></div>
      </div>
    </section>
  )
}

/* ---------------- Solutions page: live MECHCI content in Finixpa service-2 style ---------------- */
export function SolutionsSection() {
  const c = D.solutionsContent
  return (
    <section className="what-we-do-crousel-sec solutions-sec pt-100">
      <div className="container">
        <div className="row">
          {c.items.map((item) => (
            <div className="col-lg-4 col-md-6 solution-col" key={item.id}>
              <div className="what-we-do-single-inner solution-card">
                <div className="solution-card-media"><img src={item.image} alt={item.title} loading="lazy" /></div>
                <div className="what-we-do-inner-desc">
                  <h2 className="solution-title">{item.title}</h2>
                  <p>{item.text}</p>
                  <Link to="/resume/" className="what-we-do-button">Apply Now <i className="icofont-long-arrow-right" /></Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="solutions-cta" style={{ backgroundImage: `url(${c.cta.image})` }}>
        <div className="images-overlay" />
        <div className="container">
          <div className="solutions-cta-inner">
            <h2>{c.cta.title}</h2>
            <p>{c.cta.text}</p>
            <Link to="/resume/" className="apply-btn">Apply Now <i className="icofont-long-arrow-right" /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Why choose us / CTA ---------------- */
export function WhyChooseUs() {
  return (
    <section className="why-choose-us-v1-sec">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-md-12">
            <div className="video-play-button"><VideoModal /></div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="why-choose-v1">
              <div className="why-choose-v1-wrap">
                <div className="why-choose-v1-title"><span>Why Choose Us</span><h1>Why Trust Our Client</h1></div>
                {D.whyChoose.map((c) => (
                  <div className="why-choose-v1-single" key={c.id}>
                    <div className="media d-flex">
                      <div className="media-left"><div className="icon"><i className={c.icon} /></div></div>
                      <div className="media-body"><h2>{c.title}</h2><p>{c.text}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CallToAction() {
  return (
    <section className="call-to-action-sec">
      <div className="call-to-action-overlay" aria-hidden="true" />
      <div className="container call-to-action-content">
        <div className="row align-items-center">
          <div className="col-sm-8">
            <div className="call-to-action-text">
              <h2>contact with us for customer support</h2>
              <p>We provide 24/7 hours support.</p>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="call-to-action-text">
              <Link to="/contact-us/" className="btn call-to-action-btn">get support <i className="icofont-thin-double-right" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Capabilities ---------------- */
export function CapabilitiesSection() {
  return (
    <section className="capabilities-sec">
      <div className="container">
        <div className="capabilities-heading">
          <span>Capabilities</span>
          <h1>When expertise is essential, we've got you covered.</h1>
          <p>Mechci delivers expert energy solutions across power, oil, gas, chemicals, and renewables by integrating engineering, process, risk, and delivery.</p>
        </div>
        <div className="row capabilities-grid">
          {D.capabilities.map((c) => (
            <div className="col-md-4" key={c.id}>
              <article className="capability-card" style={{ backgroundImage: `url(${c.image})` }}>
                <span className="capability-icon"><i className={c.icon} /></span>
                <div className="capability-content">
                  <h2>{c.title}</h2>
                  <p>{c.description}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- How we work ---------------- */
export function HomeHowWeWorkSection() {
  const work = D.howWeWork
  return (
    <section className="how-we-work-sec">
      <div className="container">
        <div className="how-we-work-heading">
          <span>{work.eyebrow}</span>
          <h1>{work.title}</h1>
          <p>{work.text}</p>
        </div>
        <div className="row how-we-work-grid">
          {work.items.map((item) => (
            <div className="col-md-6" key={item.id}>
              <div className="how-we-work-item">
                <span className="how-we-work-icon"><i className={item.icon} /></span>
                <div className="how-we-work-text">
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Projects ---------------- */
export function LatestProjects() {
  return (
    <section className="latest-project-sec pt-100 pb-70">
      <div className="container">
        <div className="row latest-project-title-sec">
          <div className="col-md-4">
            <div className="latest-project-title"><span>Latest Projects</span><h1>Completed Project</h1></div>
          </div>
          <div className="col-md-5">
            <div className="latest-project-subtitle">
              <p>Lorem ipsum dolor sit amet, usu suscipit sadipscing et, ei sale invidunt deseruisse ius. Vivendum expetendis at has. Dolore suavitate eloquentiam eum id, usu ad oratio ponderum</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="latest-project-button"><Link to="#">View All Project <i className="icofont-long-arrow-right" /></Link></div>
          </div>
        </div>
        <div className="row">
          {D.projects.map((p) => (
            <div className="col-lg-3 col-md-6" key={p.id}>
              <div className="latest-project-inner">
                <div className="latest-project-inner-img">
                  <img src={`/img/projects/${p.image}`} alt="project" />
                  <div className="latest-project-inner-desc">
                    <div className="latest-project-inner-text"><span>{p.meta}</span><h2><Link to="#">{p.name}</Link></h2></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Gallery() {
  const [items, setItems] = useState(D.gallery)
  const [active, setActive] = useState('all')
  const filter = (cat) => {
    setItems(D.gallery.filter((g) => g.category === cat))
    setActive(cat)
  }
  return (
    <section className="gallery-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title">
              <span>Company Project</span>
              <h1>Company Project Gallery</h1>
              <div className="border-shape" />
              <p>Lorem ipsum dolor sit amet, lorem nibh lectus urna arcu, lorem erat semper, auctor suspendisse quisque molestie ut. Elit massa dui, leo enim magna. Cursus maecenas cubilia, ac nonummy, egestas mauris .</p>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="gallery-area">
            <ul className="simple-filter">
              <li className={active === 'all' ? 'active' : ''} onClick={() => { setItems(D.gallery); setActive('all') }}>All</li>
              <li className={active === 'mechanical' ? 'active' : ''} onClick={() => filter('mechanical')}>Mechanical </li>
              <li className={active === 'petroleum' ? 'active' : ''} onClick={() => filter('petroleum')}>Petroleum </li>
              <li className={active === 'technology' ? 'active' : ''} onClick={() => filter('technology')}>Technology </li>
            </ul>
            <div className="gallery-container">
              <div className="row">
                {items.map((g) => (
                  <div className="col-md-6 col-lg-3" key={g.id}>
                    <div className="gallery-item"><img src={imgSrc(g.image, 'gallery')} alt={g.title || 'galleryImage'} /><div className="gallery-overlay" /></div>
                  </div>
                ))}
              </div>
            </div>
            <LoadMore />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Team ---------------- */
function TeamMemberCard({ member }) {
  return (
    <div className="team-member">
      <div className="team-member-thumb"><img src={imgSrc(member.image, 'team')} alt={member.name || 'teamMember'} /></div>
      <h2>{member.name}</h2>
      <h3>{member.title}</h3>
      <div className="team-social-profile"><SocialLinks /></div>
    </div>
  )
}

export function TeamHeader({ expert = false }) {
  return (
    <section className="team-header-sec">
      <div className="team-sec-image">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="sec-title">
                {expert && <span>Professional Stuff</span>}
                <h1>{expert ? 'Our Company Employees' : 'Expert Stuff'}</h1>
                <div className="border-shape" />
                <p>Lorem ipsum dolor sit amet, lorem nibh lectus urna arcu, lorem erat semper, auctor suspendisse quisque molestie ut. Elit massa dui, leo enim magna. Cursus maecenas cubilia, ac nonummy, egestas mauris .</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function TeamGrid({ withText = false }) {
  return (
    <section className="team-sec pb-70">
      <div className="container">
        <div className="row">
          {withText && (
            <div className="col-lg-6 col-12">
              <div className="team-support-inner">
                <span>Support Stuff</span>
                <h1>We have Professional Stuff, 24/7 support service</h1>
                <p>Lorem ipsum dolor sit amet, choro tamquam vim id, aliquip vivendo repudiare vim te, et his case vidisse tractatos. Nec bonorum iudicabit eloquentiam eu, at reque laboramus quo.</p>
                <p>Cu mei virtute pericula expetendis, pri nihil laboramus constituto an. No labore possim has, maiorum scribentur sed eu. Sit eu prima perpetua, ex pri magna brute novum. Falli appellantur vis te, atqui moderatius efficiantur ius te, quo dicant ignota disputando ex. Quod impetus has ea, vix ea recteque principes dissentias, mucius labore sanctus ne sea.</p>
                <ul>
                  <li><Link to="/contact-us/"><i className="icofont-envelope" />Contact Us <i className="icofont-thin-double-right" /></Link></li>
                  <li><a href="tel:+88 00224564"><i className="icofont-live-support" />+88 00224564<i className="icofont-telephone" /></a></li>
                </ul>
              </div>
            </div>
          )}
          <div className={withText ? 'col-lg-6 col-12' : 'col-md-12'}>
            <div className="row">
              {D.team.map((m) => (
                <div className={withText ? 'col-md-6 col-sm-12' : 'col-lg-3 col-md-6'} key={m.id}>
                  <TeamMemberCard member={m} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function TeamSection() {
  return <><TeamHeader expert /><TeamGrid /></>
}

/* ---------------- Testimonials, counters, partners ---------------- */
function TestimonialCard({ item }) {
  return (
    <div className="single-testimonial">
      <div className="testimonial-comment-box"><img src={`/img/testimonial/${item.image}`} alt="person" /></div>
      <div className="testimonial-comment-desc">
        <h2>{item.name}</h2>
        <p>{item.text}</p>
        <span className="client-rating">
          {[1, 2, 3, 4, 5].map((n) => <i className="icofont-star" key={n} />)}
        </span>
      </div>
    </div>
  )
}

export function TestimonialsSection() {
  return (
    <section className="testimonial-v1-sec">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title"><h1>What Say Our Client</h1><p>Lorem ipsum dolor sit amet, lorem nibh lectus urna arcu, lorem erat semper, auctor suspendisse quisque molestie ut. Elit massa dui, leo enim magna. Cursus maecenas cubilia, ac nonummy, egestas mauris .</p></div>
          </div>
        </div>
        <div className="row">
          <div className="col-md-12">
            <div className="testimonial-v1-all">
              <Swiper
                modules={[Autoplay, Pagination, Keyboard]}
                spaceBetween={50}
                slidesPerView={Math.min(3, D.testimonialsV1.length)}
                autoplay={{ delay: 2500, disableOnInteraction: false }}
                pagination={{ clickable: true, dynamicBullets: true }}
                loop={D.testimonialsV1.length > 3}
                keyboard={{ enabled: true }}
                breakpoints={{ 220: { slidesPerView: 1, spaceBetween: 20 }, 768: { slidesPerView: Math.min(3, D.testimonialsV1.length), spaceBetween: 40 } }}
              >
                {D.testimonialsV1.map((t) => <SwiperSlide key={t.id}><TestimonialV1Card item={t} /></SwiperSlide>)}
              </Swiper>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TestimonialV1Card({ item }) {
  return (
    <div className="single-testimonial-v1">
      <div className="testimonial-v1-img"><img src={imgSrc(item.image, 'client')} alt={item.name || 'client'} /></div>
      <div className="details"><h2><Link to="#">{item.name}</Link></h2><span>{item.designation}</span></div>
      <div className="rating"><p>{item.text}</p>{[1, 2, 3, 4, 5].map((n) => <i className="icofont-star" key={n} />)}</div>
    </div>
  )
}

export function TestimonialCount() {
  return (
    <section className="testimonial-count-up-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-md-12">
            <div className="all-testimonial">
              <Swiper
                modules={[Autoplay, Pagination, Keyboard]}
                slidesPerView={1}
                autoplay={{ delay: 2500, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop
                keyboard={{ enabled: true }}
              >
                {D.testimonials.map((t) => <SwiperSlide key={t.id}><TestimonialCard item={t} /></SwiperSlide>)}
              </Swiper>
            </div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="row">
              {D.counters.map((c) => (
                <div className="col-6" key={c.id}>
                  <div className="count-up-inner">
                    <div className="countup-text">
                      <h2 className="counter"><CountUp start={c.start} end={c.end} delay={c.delay} /></h2>
                      <h4>{c.text}</h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Partners() {
  return (
    <div className="all-partner-sec">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="all-partner">
              <Swiper
                modules={[Autoplay, Keyboard]}
                slidesPerView={4}
                autoplay={{ delay: 2000, disableOnInteraction: false }}
                loop
                keyboard={{ enabled: true }}
                breakpoints={{ 220: { slidesPerView: 1, spaceBetween: 20 }, 480: { slidesPerView: 2, spaceBetween: 20 }, 768: { slidesPerView: 3, spaceBetween: 20 }, 992: { slidesPerView: 4, spaceBetween: 20 }, 1200: { slidesPerView: 5, spaceBetween: 20 } }}
              >
                {D.partners.map((p) => (
                  <SwiperSlide key={p.id}><div className="single-partner"><img src={imgSrc(p.image, 'partner')} alt="partner" /></div></SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Clients (home) ---------------- */
export function ClientsSection() {
  return (
    <section className="clients-sec">
      <div className="container">
        <div className="clients-heading">
          <h1>Our Clients</h1>
          <div className="clients-title-border" />
        </div>
        <div className="clients-slider">
          <Swiper
            modules={[Autoplay, Keyboard]}
            spaceBetween={8}
            slidesPerView={8}
            autoplay={{ delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true }}
            loop
            keyboard={{ enabled: true }}
            breakpoints={{
              220: { slidesPerView: 3, spaceBetween: 6 },
              480: { slidesPerView: 4, spaceBetween: 6 },
              768: { slidesPerView: 6, spaceBetween: 8 },
              992: { slidesPerView: 8, spaceBetween: 8 },
              1200: { slidesPerView: 8, spaceBetween: 8 },
            }}
          >
            {D.clientLogos.map((c) => (
              <SwiperSlide key={c.id}>
                <div className="single-client"><img src={c.image} alt={`${c.name} client logo`} loading="lazy" /></div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Blog ---------------- */
export function BlogCard({ blog }) {
  return (
    <div className="single-blog">
      <div className="single-blog-img"><img src={imgSrc(blog.image, 'blog')} alt="blog" /></div>
      <div className="single-blog-dsc">
        <ul>
          <li><i className="icofont-clock-time" />{blog.date}</li>
          <li><i className="icofont-ui-user" />{blog.author}</li>
          <li><i className="icofont-comment" />{blog.comment}</li>
        </ul>
        <h2 className="blg-title"><Link to="/blog-details#">{blog.title}</Link></h2>
        <p>{blog.text}</p>
        <Link to="/blog-details#" className="read-more-button">Learn More<i className="icofont-long-arrow-right" /></Link>
      </div>
    </div>
  )
}

export function BlogSection() {
  return (
    <section className="blog-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title"><h1>Our Latest Blog</h1><p>Lorem ipsum dolor sit amet, lorem nibh lectus urna arcu, lorem erat semper, auctor suspendisse quisque molestie ut. Elit massa dui, leo enim magna. Cursus maecenas cubilia, ac nonummy, egestas mauris .</p></div>
          </div>
        </div>
        <div className="row">
          {D.blogs.slice(0, 3).map((b) => (
            <div className="col-sm-12 col-lg-4" key={b.id}><BlogCard blog={b} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function BlogPageSection() {
  return (
    <section className="blog-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          {D.blogs.map((b) => (
            <div className="col-sm-12 col-md-6 col-lg-4" key={b.id}><BlogCard blog={b} /></div>
          ))}
        </div>
        <LoadMore />
      </div>
    </section>
  )
}

/* ---------------- About Us page (content from mechci.com/about-us) ---------------- */
export function AboutIntroSection() {
  const c = D.aboutContent
  const cert = c.certification
  return (
    <section className="about-us-sec about-intro-sec pt-100 pb-70">
      <div className="container">
        {/* Row 1: about content on the left, small ISO certificate image on the right (same height) */}
        <div className="row about-top-row">
          <div className="col-lg-6 col-md-12">
            <div className="about-desc about-desc-justify">
              <div className="sec-title"><h1>{c.intro.title}</h1></div>
              {c.intro.paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
              <div className="read-more-btn"><Link to="/contact-us/">Contact Us</Link></div>
            </div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="about-cert-block">
              <div className="sec-title about-cert-title"><h1>{cert.title}</h1></div>
              <div className="about-us-img about-cert-img-wrap">
                <img className="about-cert-img" src={cert.image} alt="MEPL ISO 9001:2015 certificate" />
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: "What Makes Us Different" + "What We Do" on the left, engineering image on the right (same height) */}
        <div className="row about-combined-row mt-40">
          <div className="col-lg-7 col-md-12">
            <div className="about-desc about-desc-justify about-diff-item">
              <h2 className="about-diff-title">{c.difference.title}</h2>
              <p>{c.difference.text}</p>
            </div>
            <div className="about-desc about-desc-justify about-diff-item about-diff-item-spaced">
              <h2 className="about-diff-title">{c.whatWeDo.title}</h2>
              <p>{c.whatWeDo.text}</p>
            </div>
          </div>
          <div className="col-lg-5 col-md-12">
            <div className="about-us-img about-engineering-img">
              <img src={c.intro.image} alt="MECHCI engineering consultation" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HowWeWorkSection() {
  const c = D.aboutContent.howWeWork
  return (
    <section className="pt-70 pb-70 about-work-sec">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title">
              <span>{c.kicker}</span>
              <h1>{c.title}</h1>
              <p>{c.intro}</p>
            </div>
          </div>
        </div>
        <div className="row">
          {c.steps.map((step) => (
            <div className="col-md-6 col-lg-3" key={step.id}>
              <div className="finix-iconbox h-100">
                <i className={step.icon} />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutWhyChooseUsSection() {
  const c = D.aboutContent
  return (
    <section className="about-why-choose-sec pt-90 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="sec-title"><h1>Why Choose Us</h1></div>
            <div className="about-why-groups">
              <div className="about-why-grid">
                {c.whyChooseUs.slice(0, 4).map((item, i) => (
                  <div className="count-up-inner" key={item}>
                    <div className="countup-text">
                      <h2 className="counter">{String(i + 1).padStart(2, '0')}</h2>
                      <h4>{item}</h4>
                    </div>
                  </div>
                ))}
              </div>
              <div className="about-why-grid">
                {c.whyChooseUs.slice(4).map((item, i) => (
                  <div className="count-up-inner" key={item}>
                    <div className="countup-text">
                      <h2 className="counter">{String(i + 5).padStart(2, '0')}</h2>
                      <h4>{item}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AboutExpertiseSection() {
  const icons = ['icofont-industries-2', 'icofont-settings', 'icofont-engineer', 'icofont-ruler-compass-alt', 'icofont-safety', 'icofont-law-document', 'icofont-light-bulb', 'icofont-heart', 'icofont-shield']
  return (
    <section className="about-expertise-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title"><span>Our Capabilities</span><h1>Our Expertise</h1></div>
          </div>
        </div>
        <div className="row">
          {D.aboutContent.expertise.map((item, i) => (
            <div className="col-lg-4 col-md-6" key={item}>
              <div className="finix-iconbox h-100"><i className={icons[i % icons.length]} /><h3>{item}</h3></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutStandardsSection() {
  return (
    <section className="about-standards-sec pt-70 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="sec-title"><span>Our Commitments</span><h1>Standards</h1></div>
          </div>
        </div>
        <div className="row">
          {D.aboutContent.standards.map((standard) => (
            <div className="col-md-6 col-lg-4" key={standard.id}>
              <div className="finix-iconbox h-100">
                <i className={standard.icon} />
                <h3>{standard.title}</h3>
                <p>{standard.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutCertificationSection() {
  const c = D.aboutContent.certification
  return (
    <section className="about-us-sec about-certification-sec pt-70 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div className="sec-title about-certification-title"><h1>{c.title}</h1></div>
            <div className="about-us-img"><img className="about-cert-img" src={c.image} alt="MEPL ISO 9001:2015 certificate" /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
