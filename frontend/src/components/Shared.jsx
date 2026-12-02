import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Fade from 'react-reveal/Fade'

export { Fade }

export function PageHeading({ pageTitle, bannerImage }) {
  return (
    <section
      className="page-heading-sec"
      style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : undefined}
    >
      <div className="images-overlay" />
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="page-heading"><h1>{pageTitle || '404 Error Page'}</h1></div>
            <div className="page-breadcrumb-inner">
              <div className="page-breadcrumb">
                <div className="breadcrumb-list">
                  <ul>
                    <li><Link to="/#">Home</Link></li>
                    <li><Link to="#">{pageTitle || '404 Error Page'}</Link></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Preloader() {
  return (
    <div className="preloader">
      <div className="preloader-status" />
    </div>
  )
}

export function ScrollUp() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 200)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })
  return visible ? (
    <button className="customScrollUp" onClick={toTop}>
      <i className="icofont-rocket-alt-1" />
    </button>
  ) : null
}

export function Pagination() {
  return (
    <div className="row">
      <div className="col-md-12">
        <ul className="pagination custom-pagination">
          <li className="active"><Link to="#">01</Link></li>
          <li><Link to="#">02</Link></li>
          <li><Link to="#">03</Link></li>
          <li><Link to="#">04</Link></li>
        </ul>
      </div>
    </div>
  )
}

export function LoadMore({ text = 'Load More Project' }) {
  return (
    <div className="row">
      <div className="col-md-12">
        <div className="gallery-load-more-btn">
          <Link to="#">{text} <i className="icofont-thin-double-right" /></Link>
        </div>
      </div>
    </div>
  )
}

export function VideoModal() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="modal-video-effect">
        {open && (
          <div className="modal-video" role="dialog" aria-label="You just opened the modal video" onClick={() => setOpen(false)}>
            <div className="modal-video-body">
              <div className="modal-video-inner" style={{ width: '100%' }}>
                <div className="modal-video-movie-wrap" style={{ paddingBottom: '56.25%' }}>
                  <button className="modal-video-close-btn" aria-label="Close the modal by clicking here" onClick={() => setOpen(false)} />
                  <iframe
                    width="460"
                    height="230"
                    src="https://www.youtube.com/embed/7e90gBu4pas?autoplay=1&cc_load_policy=1&controls=1&fs=1&iv_load_policy=1&rel=0&showinfo=1&theme=dark&wmode=transparent"
                    frameBorder="0"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    tabIndex="-1"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Link className="mfp-iframe vedio-play" onClick={() => setOpen(true)}>
        <i className="icofont-play" />
      </Link>
    </>
  )
}
