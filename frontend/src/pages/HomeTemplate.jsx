import {
  Hero, AboutSection, ServicesSection, WhyChooseUs, CallToAction,
  Gallery, TeamHeader, TeamGrid, TestimonialsSection, BlogSection,
} from '../components/Sections'

/* Finixpa reference home layout, filled with MECHCI content from data.js.
   Header and Footer are rendered globally by App, so they are not repeated here. */
export default function HomeTemplate() {
  return (
    <main id="content">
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
    </main>
  )
}
