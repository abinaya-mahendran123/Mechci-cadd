import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { PageHeading } from '../components/Shared'
import { ServicePageGrid, WhatWeDoGrid } from '../components/Sections'
import * as D from '../data'

export function ServicePage() {
  return (
    <>
      <Header parentMenu="service" />
      <PageHeading pageTitle="Service Page 1" />
      <ServicePageGrid />
      <Footer />
    </>
  )
}

export function ServicePage2() {
  return (
    <>
      <Header parentMenu="service" />
      <PageHeading pageTitle="Service Page 2" />
      <WhatWeDoGrid />
      <Footer />
    </>
  )
}

function ServiceCategoryList() {
  return (
    <ul>
      {D.serviceCategories.map((c) => <li key={c}><Link to="#">{c}</Link></li>)}
    </ul>
  )
}

function RelatedServiceCard({ item }) {
  return (
    <div className="media">
      <div className="service-thumb">
        <Link to="/service-details#"><img src={`/img/service/${item.image}`} alt="serviceImage" /></Link>
        <div className="service-icon" />
      </div>
      <div className="service-inner-text">
        <div className="media">
          <div className="media-left"><div className="service_icon"><i className={item.icon} /></div></div>
          <div className="media-body"><h2><Link to="/service-details#">{item.title}</Link></h2></div>
        </div>
        <p>{item.text}</p>
        <Link to="#" className="/service-read-more#">Read More <i className="fa fa-angle-right" /></Link>
      </div>
    </div>
  )
}

function ServiceDetailsContent() {
  return (
    <section className="service-details-page pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-md-4">
            <div className="sidebar">
              <div className="service-cat-widget">
                <h2 className="widget-title">Service Category</h2>
                <ServiceCategoryList />
              </div>
              <div className="brochures-widget">
                <h2 className="widget-title">Brochure</h2>
                <ul>
                  <li><Link to="#"><i className="icofont-file-pdf me-2" /> Download.Pdf<span><i className="icofont-download-alt" /></span></Link></li>
                  <li><Link to="#"><i className="icofont-file-document me-2" /> Download.Doc<span><i className="icofont-download-alt" /></span></Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-md-8">
            <div className="service-details">
              <div className="service-details-thumb"><img src="/img/service/service_details.jpg" alt="serviceDetails" /></div>
              <h2>Repair Technology Eos no luptatum incorrupte. Ex dicant mucius pro, ignota detraxit mnesarchum sed cu. Vim no affert eligendi. </h2>
              <p>Eos no luptatum incorrupte. Ex dicant mucius pro, ignota detraxit mnesarchum sed cu. Vim no affert eligendi. Habeo efficiantur liberavisse nam ea. Eu est animal facilisis, sea ubique placerat in. Nonumy fierent vel ut, cu mea errem nullam facilisi.</p>
              <div className="row">
                {D.serviceDetailsInfo.map((info) => (
                  <div className="col-md-6" key={info.id}>
                    <div className="faq-single">
                      <div className="media">
                        <div className="media-left"><div className="icon"><i className={info.icon} /></div></div>
                        <div className="media-body"><h2>{info.title}</h2><p>{info.text}</p></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="related-service">
              <div className="related-service-title">
                <div className="col-md-12"><div className="sec-title"><h1>Related Service</h1></div></div>
              </div>
              <div className="row">
                {D.relatedService.map((item) => (
                  <div className="col-md-6 col-sm-12 related-service-inner" key={item.id}>
                    <RelatedServiceCard item={item} />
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

export function ServiceDetails() {
  return (
    <>
      <Header parentMenu="service" />
      <PageHeading pageTitle="Service Details" />
      <ServiceDetailsContent />
      <Footer />
    </>
  )
}
