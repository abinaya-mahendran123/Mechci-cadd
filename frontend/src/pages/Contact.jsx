import { useState } from 'react'
import { toast } from 'react-hot-toast'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { PageHeading } from '../components/Shared'
import PhoneInput, { DEFAULT_COUNTRY_CODE, combinePhone } from '../components/PhoneInput'

function ContactForm() {
  const [phoneCode, setPhoneCode] = useState(DEFAULT_COUNTRY_CODE)
  const [phoneNumber, setPhoneNumber] = useState('')
  const submit = (e) => {
    e.preventDefault()
    e.target.reset()
    setPhoneCode(DEFAULT_COUNTRY_CODE)
    setPhoneNumber('')
    toast.success('Thanks for Your Message')
  }
  return (
    <div className="contact-page-form">
      <h2>Get in Touch</h2>
      <form onSubmit={submit}>
        <div className="row">
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="text" placeholder="Your Name*" name="name" autoComplete="off" required /></div></div>
          <div className="col-md-6 col-sm-12"><div className="single-input-field"><input type="email" placeholder="E-mail*" name="email" autoComplete="off" required /></div></div>
          <div className="col-md-6 col-sm-12">
            <div className="single-input-field single-input-field--phone">
              <PhoneInput
                id="contact-page-phone"
                name="phone_number"
                code={phoneCode}
                number={phoneNumber}
                onCodeChange={setPhoneCode}
                onNumberChange={setPhoneNumber}
                required
                placeholder="Phone Number*"
              />
              <input type="hidden" name="phone" value={combinePhone(phoneCode, phoneNumber)} />
            </div>
          </div>
          <div className="col-md-6 col-sm-12">
            <div className="single-input-field">
              <select name="service" defaultValue="" required>
                <option value="" disabled>Select a Service*</option>
                <option value="Process Engineering">Process Engineering</option>
                <option value="Piping & Pipe Line">Piping & Pipe Line</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil & Structural">Civil & Structural</option>
                <option value="Process Safety (HSE)">Process Safety (HSE)</option>
                <option value="Technical Safety Study">Technical Safety Study</option>
                <option value="Electrical">Electrical</option>
                <option value="Instrumentation & Telecom">Instrumentation & Telecom</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>
          <div className="col-sm-12 message-input"><div className="single-input-field"><textarea placeholder="Write Your Message*" name="message" autoComplete="off" required /></div></div>
          <button type="submit" className="submit-btn">Send Now</button>
        </div>
      </form>
    </div>
  )
}

function ContactInfo() {
  return (
    <>
      <div className="contact-info">
        <div className="contact-info-item">
          <div className="contact-info-icon"><i className="icofont-map-pins" /></div>
          <div className="contact-info-text"><h2>address</h2><span>Californiya , United State</span></div>
        </div>
      </div>
      <div className="contact-info">
        <div className="contact-info-item">
          <div className="contact-info-icon"><i className="icofont-email" /></div>
          <div className="contact-info-text">
            <h2>e-mail</h2>
            <span> <a href="mailto:company@gmail.com">company@gmail.com</a> </span>
            <span> <a href="mailto:yourmail@gmail.com">yourmail@gmail.com</a> </span>
          </div>
        </div>
      </div>
      <div className="contact-info">
        <div className="contact-info-item">
          <div className="contact-info-icon"><i className="icofont-wall-clock" /></div>
          <div className="contact-info-text">
            <h2>office time</h2>
            <span>Mon - Thu 9:00 am - 4.00 pm</span>
            <span>Thu - Sat 10.00 pm - 5.00 pm</span>
            <span>Sunday Office Holiday</span>
          </div>
        </div>
      </div>
    </>
  )
}

function ContactContent() {
  return (
    <section className="contact-page-sec pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-lg-8 col-md-12"><ContactForm /></div>
          <div className="col-lg-4 col-md-12"><ContactInfo /></div>
        </div>
        <div className="contact-page-map mt-5">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d503103.25504622894!2d-118.94592338887756!3d34.065964560335836!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2c75ddc27da13%3A0xe22fdf6f254608f4!2z4Kay4Ka4IOCmj-CmnuCnjeCmnOCnh-CmsuCnh-CmuCwg4KaV4KeN4Kav4Ka-4Kay4Ka_4Kar4KeL4Kaw4KeN4Kao4Ka_4Kav4Ka84Ka-LCDgpq7gpr7gprDgp43gppXgpr_gpqgg4Kav4KeB4KaV4KeN4Kak4Kaw4Ka-4Ka34KeN4Kaf4KeN4Kaw!5e0!3m2!1sbn!2sbd!4v1497798250780"
            width="100%"
            height="450"
            allowFullScreen
            title="Google Map"
          />
        </div>
      </div>
    </section>
  )
}

export default function Contact() {
  return (
    <>
      <Header />
      <PageHeading pageTitle="Contact Us" />
      <ContactContent />
      <Footer />
    </>
  )
}
