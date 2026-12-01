import {
  Hero, AboutSection, SectorSection, ServicesSection, WhyChooseUs, CallToAction,
  CapabilitiesSection, HomeHowWeWorkSection, TestimonialsSection, BlogSection,
  ClientsSection,
} from '../components/Sections'

function SectionGap() {
  return <div className="home-section-gap" aria-hidden="true" />
}

/* Finixpa reference home layout, filled with MECHCI content from data.js.
   Header and Footer are rendered globally by App, so they are not repeated here. */
export default function HomeTemplate() {
  return (
    <main id="content" className="home-content">
      <Hero />
      <SectionGap />
      <AboutSection />
      <SectionGap />
      <SectorSection />
      <SectionGap />
      <ServicesSection />
      <SectionGap />
      <WhyChooseUs />
      <SectionGap />
      <HomeHowWeWorkSection />
      <SectionGap />
      <CallToAction />
      <SectionGap />
      <CapabilitiesSection />
      <SectionGap />
      <TestimonialsSection />
      <SectionGap />
      <BlogSection />
      <ClientsSection />
    </main>
  )
}
