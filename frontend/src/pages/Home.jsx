import Header from '../components/Header'
import Footer from '../components/Footer'
import {
  Hero, AboutSection, ServicesSection, WhyChooseUs, CallToAction,
  Gallery, TeamHeader, TeamGrid, TestimonialsSection, BlogSection,
} from '../components/Sections'

export default function Home() {
  return (
    <>
      <Header parentMenu="home" />
      <Hero />
      <AboutSection />
      <ServicesSection />
      <WhyChooseUs />
      <CallToAction />
      <Gallery />
      <TeamHeader expert />
      <TeamGrid withText />
      <TestimonialsSection />
      <BlogSection />
      <Footer />
    </>
  )
}
