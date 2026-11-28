import Header from '../components/Header'
import Footer from '../components/Footer'
import {
  Hero, WhatWeDo, CallToAction, LatestProjects, TeamSection,
  TestimonialCount, BlogSection, Partners,
} from '../components/Sections'

export default function Home2() {
  return (
    <>
      <Header parentMenu="home" />
      <Hero />
      <WhatWeDo />
      <CallToAction />
      <LatestProjects />
      <TeamSection />
      <TestimonialCount />
      <BlogSection />
      <Partners />
      <Footer />
    </>
  )
}
