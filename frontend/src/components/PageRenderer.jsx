import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade } from 'swiper/modules'
import { Link } from 'react-router-dom'
import Widget, { plain } from './Widgets'

function Hero({ section }) {
  const settings = section.settings || {}
  const images = (settings.background_slideshow_gallery || []).map((x) => x.url)
  if (!images.length && settings.background_image?.url) images.push(settings.background_image.url)

  const widgets = (section.columns || []).flatMap((c) => c.widgets || [])
  const eyebrow = widgets.find((w) => w.type === 'heading' && w.settings?.header_size === 'h6')
  const title = widgets.find((w) => w.type === 'heading' && w.settings?.header_size !== 'h6')
  const text = widgets.find((w) => w.type === 'text-editor')
  const buttons = widgets.filter((w) => w.type === 'button')

  return (
    <section className="all-slide banner-slide finix-hero">
      <Swiper modules={[Autoplay, EffectFade]} effect="fade" autoplay={{ delay: 4500, disableOnInteraction: false }} loop={images.length > 1} className="finix-hero-swiper">
        {images.map((url) => (
          <SwiperSlide key={url} style={{ backgroundImage: `url(${url})` }} />
        ))}
      </Swiper>
      <div className="slider-overlay" />
      <div className="slider-wrapper">
        <div className="slider-caption">
          <div className="slider-text">
            {eyebrow && <span className="subtitle">{plain(eyebrow.settings.title)}</span>}
            {title && <h1>{plain(title.settings.title)}</h1>}
            {text && <div className="finix-hero-text" dangerouslySetInnerHTML={{ __html: text.settings.text || text.settings.editor || '' }} />}
            {buttons.length > 0 && (
              <ul>
                {buttons.map((b) => <li key={b.id}><Link to={b.settings?.link?.url || '#'}>{plain(b.settings?.text)}</Link></li>)}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function PageHeading({ title }) {
  return (
    <section className="page-heading-sec finix-page-heading">
      <div className="images-overlay" />
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="page-heading"><h1>{title}</h1></div>
            <div className="page-breadcrumb-inner">
              <div className="page-breadcrumb">
                <ul className="breadcrumb-list">
                  <li><Link to="/">Home</Link></li>
                  <li><Link to="#">{title}</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ColSize(size) {
  if (size === 100 || !size) return 'col-lg-12'
  if (size >= 50) return 'col-lg-6'
  if (size >= 33) return 'col-lg-4'
  if (size >= 25) return 'col-lg-3'
  return 'col-lg-6'
}

function Column({ column, skipHeadingId }) {
  const widgets = (column.widgets || []).filter((widget) => widget.id !== skipHeadingId)
  return (
    <div className={ColSize(column.settings?._column_size)}>
      <div className="finix-column">
        {widgets.map((widget) => <Widget key={widget.id} widget={widget} />)}
        {(column.children || []).map((child, i) => (
          <div className="row finix-nested" key={child.id || i}>
            {(child.columns || []).map((sub) => <Column key={sub.id} column={sub} />)}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PageRenderer({ page, isHome }) {
  const sections = page.sections || []

  return (
    <>
      {isHome && sections[0] && <Hero section={sections[0]} />}
      {!isHome && <PageHeading title={page.title} />}
      {sections.map((section, index) => {
        if (isHome && index === 0) return null
        const firstHeading = (section.columns || []).flatMap((c) => c.widgets || []).find((w) => w.type === 'heading')
        const skip = !isHome && index === 0 && firstHeading && plain(firstHeading.settings.title).toLowerCase() === page.title.toLowerCase()
        return (
          <section className={`finix-section ${index % 2 === 0 ? 'bg-color' : ''} finix-section-${index}`} key={section.id || index}>
            <div className="container">
              <div className="row">
                {(section.columns || []).map((column) => (
                  <Column key={column.id} column={column} skipHeadingId={skip ? firstHeading?.id : null} />
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}
