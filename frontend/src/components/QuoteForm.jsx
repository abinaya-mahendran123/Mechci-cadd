import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { postContact } from '../api'
import { services } from '../data'
import PhoneInput, { DEFAULT_COUNTRY_CODE, combinePhone } from './PhoneInput'

export function ContactFillForm({
  idPrefix = 'contact',
  onSuccess,
  title = 'Fill this form',
  description = 'Reach out to explore innovative energy solutions that fit your specific industry needs!',
  showHeader = true,
  titleVariant = 'default',
}) {
  const empty = { name: '', company: '', phoneCode: DEFAULT_COUNTRY_CODE, phoneNumber: '', email: '', service: '', message: '' }
  const [values, setValues] = useState(empty)
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })
  const serviceOptions = [...services.map((s) => s.title), 'Others']
  const fieldId = (name) => `${idPrefix}-${name}`

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await postContact({
        name: values.name,
        email: values.email,
        phone: combinePhone(values.phoneCode, values.phoneNumber),
        subject: values.service || values.company || 'Contact form',
        message: [
          values.company ? `Company: ${values.company}` : '',
          values.service ? `Service: ${values.service}` : '',
          values.message,
        ].filter(Boolean).join('\n'),
      })
      toast.success('Thanks for your message')
      setValues(empty)
      onSuccess?.()
    } catch (err) {
      toast.error(err.message || 'Could not send your message')
    } finally {
      setBusy(false)
    }
  }

  const isTagHeader = titleVariant === 'tag'

  return (
    <div className={`contact-fill-form${isTagHeader ? ' contact-fill-form--tag' : ''}`}>
      {showHeader && isTagHeader ? (
        <div className="about-us-contact-title contact-form-tag">
          <h2>{title}</h2>
          <span className="contact-title-border" aria-hidden="true" />
        </div>
      ) : null}
      <div className="contact-fill-form-body">
        {showHeader && !isTagHeader ? (
          <>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
            <div className="contact-fill-form-line" />
          </>
        ) : null}
        {showHeader && isTagHeader && description ? <p>{description}</p> : null}
      <form onSubmit={submit}>
        <div className="row">
          <div className="col-md-6">
            <label htmlFor={fieldId('full-name')}>Full Name</label>
            <input id={fieldId('full-name')} type="text" placeholder="Full Name" value={values.name} onChange={set('name')} required />
          </div>
          <div className="col-md-6">
            <label htmlFor={fieldId('company')}>Company</label>
            <input id={fieldId('company')} type="text" placeholder="Company" value={values.company} onChange={set('company')} />
          </div>
          <div className="col-md-6">
            <label htmlFor={fieldId('phone')}>Phone</label>
            <PhoneInput
              id={fieldId('phone')}
              name="phone"
              code={values.phoneCode}
              number={values.phoneNumber}
              onCodeChange={(phoneCode) => setValues((v) => ({ ...v, phoneCode }))}
              onNumberChange={(phoneNumber) => setValues((v) => ({ ...v, phoneNumber }))}
              required
              placeholder="Phone number"
            />
          </div>
          <div className="col-md-6">
            <label htmlFor={fieldId('email')}>Email</label>
            <input id={fieldId('email')} type="email" placeholder="Email" value={values.email} onChange={set('email')} required />
          </div>
          <div className="col-12">
            <label htmlFor={fieldId('service')}>Service</label>
            <select
              id={fieldId('service')}
              value={values.service}
              onChange={set('service')}
              required
            >
              <option value="">Select a Service</option>
              {serviceOptions.map((title) => (
                <option key={title} value={title}>{title}</option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label htmlFor={fieldId('requirements')}>Your Requirements</label>
            <textarea id={fieldId('requirements')} placeholder="Your Requirements" value={values.message} onChange={set('message')} required />
          </div>
          <div className="col-12">
            <button type="submit" className="contact-fill-submit" disabled={busy}>{busy ? 'Sending…' : 'Submit'}</button>
          </div>
        </div>
      </form>
      </div>
    </div>
  )
}

export function QuoteModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="quote-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="quote-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Get a Quote"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="quote-modal-close" onClick={onClose} aria-label="Close quote form">
          <i className="fa-solid fa-xmark" />
        </button>
        <ContactFillForm idPrefix="quote" onSuccess={onClose} />
      </div>
    </div>
  )
}
