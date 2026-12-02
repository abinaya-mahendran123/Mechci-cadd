import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { PageHeading } from '../components/Shared'
import { TeamSection, TestimonialCount } from '../components/Sections'

function AboutUs() {
  return (
    <section className="about-us-sec pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-md-12">
            <div className="about-desc">
              <div className="sec-title"><h1>About Our Company</h1></div>
              <p>Vel id noluisse delicatissimi, aeque reformidans per ea, sed utamur quaestio eu. Vim quem platonem an, quis alia cotidieque te pri, te legendos gubergren contentiones mea. Sumo tempor eam et.</p>
              <p>Malis aliquam inermis eu est. Sea ei noster option, nec possit evertitur instructior no.</p>
              <div className="read-more-btn"><Link to="/contact-us/">Contact Us</Link></div>
            </div>
          </div>
          <div className="col-lg-6 col-md-12">
            <div className="about-us-img"><img src="/img/about/about.jpg" alt="about" /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function About() {
  return (
    <>
      <Header />
      <PageHeading pageTitle="About Page" />
      <AboutUs />
      <TeamSection />
      <TestimonialCount />
      <Footer />
    </>
  )
}
