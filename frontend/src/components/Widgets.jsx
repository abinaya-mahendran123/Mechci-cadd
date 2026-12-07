import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { postContact, postResume } from '../api'
import PhoneInput, { DEFAULT_COUNTRY_CODE, combinePhone, splitPhone } from './PhoneInput'

function safeHTML(value) {
  return String(value || '').replace(/<script[\s\S]*?<\/script>/gi, '')
}

export function Rich({ html, className = '' }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: safeHTML(html) }} />
}

export function plain(value) {
  return String(value || '').replace(/<[^>]*>/g, '').trim()
}

function fieldName(field) {
  const id = field.custom_id || ''
  const label = plain(field.field_label || field.placeholder || '').toLowerCase()
  const type = field.field_type || 'text'
  if (type === 'email') return 'email'
  if (type === 'tel') return 'phone'
  if (type === 'textarea') return 'message'
  if (type === 'upload') return 'cv'
  if (type === 'select') return 'job'
  if (label.includes('company')) return 'company'
  if (label.includes('subject')) return 'subject'
  if (id === 'name' || label.includes('name')) return 'name'
  return id || 'message'
}

function DynamicForm({ form }) {
  const settings = form.settings || {}
  const fields = settings.form_fields || []
  const isResume = fields.some((f) => f.field_type === 'upload')
  const [values, setValues] = useState({})
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      const payload = Object.fromEntries(
        Object.entries(values).filter(([k]) => !k.endsWith('__code') && !k.endsWith('__num'))
      )
      if (isResume) {
        const data = new FormData()
        Object.entries(payload).forEach(([k, v]) => data.append(k, v || ''))
        if (file) data.append('cv', file)
        else throw new Error('Please choose your CV')
        await postResume(data)
      } else {
        await postContact(payload)
      }
      toast.success(settings.success_message || 'Your submission was successful.')
      setValues({})
      setFile(null)
      event.target.reset()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="finix-form" onSubmit={submit}>
      <div className="row">
        {fields.map((field) => {
          const name = fieldName(field)
          const type = field.field_type || 'text'
          const label = plain(field.field_label || field.placeholder || name)
          const col = String(field.width || '') === '50' ? 'col-md-6' : 'col-md-12'
          const inputId = `${form.id}-${field._id || name}`
          return (
            <div className={`${col} finix-field`} key={inputId}>
              <label htmlFor={inputId}>{label}{field.required === 'true' && <span className="finix-required"> *</span>}</label>
              {type === 'textarea' ? (
                <textarea id={inputId} name={name} rows="6" placeholder={field.placeholder || label}
                  value={values[name] || ''} required={field.required === 'true'}
                  onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
              ) : type === 'select' ? (
                <select id={inputId} name={name} value={values[name] || ''}
                  required={field.required === 'true'}
                  onChange={(e) => setValues({ ...values, [name]: e.target.value })}>
                  <option value="">Select Job</option>
                  {(field.options || []).map((option) => (
                    <option key={option.value} value={option.value}>{option.label || option.text}</option>
                  ))}
                </select>
              ) : type === 'upload' ? (
                <input id={inputId} type="file" accept=".pdf,.doc,.docx" required
                  onChange={(e) => setFile(e.target.files?.[0] || null)} />
              ) : type === 'tel' ? (
                <PhoneInput
                  id={inputId}
                  name={name}
                  code={values[`${name}__code`] || DEFAULT_COUNTRY_CODE}
                  number={values[`${name}__num`] || ''}
                  onCodeChange={(code) => {
                    const num = values[`${name}__num`] || ''
                    setValues({ ...values, [`${name}__code`]: code, [name]: combinePhone(code, num) })
                  }}
                  onNumberChange={(num) => {
                    const code = values[`${name}__code`] || DEFAULT_COUNTRY_CODE
                    setValues({ ...values, [`${name}__num`]: num, [name]: combinePhone(code, num) })
                  }}
                  required={field.required === 'true'}
                  placeholder={field.placeholder || label}
                />
              ) : (
                <input id={inputId} type={type === 'email' ? 'email' : 'text'}
                  name={name} placeholder={field.placeholder || label}
                  value={values[name] || ''} required={field.required === 'true'}
                  onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
              )}
            </div>
          )
        })}
        <div className="col-md-12">
          <button className="finix-btn" type="submit" disabled={busy}>
            {busy ? 'Sending…' : settings.submit_button_text || 'Submit'}
          </button>
        </div>
      </div>
    </form>
  )
}

export function Widget({ widget }) {
  const type = widget.type
  const s = widget.settings || {}

  switch (type) {
    case 'heading': {
      const text = plain(s.title)
      if (text === 'Heading') return null
      if (s.header_size === 'h6' || text.length < 40) return <span className="finix-eyebrow">{text}</span>
      return <h2 className="finix-h2">{text}</h2>
    }
    case 'text-editor':
      return <Rich html={s.text || s.editor} className="finix-text" />
    case 'image':
      return s.image?.url ? (
        <figure className="finix-image">
          <img src={s.image.url} alt={plain(s.image.alt || '') || 'MECHCI'} loading="lazy" />
          {s.caption && <figcaption>{plain(s.caption)}</figcaption>}
        </figure>
      ) : null
    case 'button':
      return s.text ? (
        <Link className="finix-btn" to={s.link?.url || '#'}>{plain(s.text)} <i className="icofont-thin-double-right" /></Link>
      ) : null
    case 'icon-box':
      return (
        <article className="finix-iconbox">
          {s.selected_icon?.value && <i className={s.selected_icon.value} />}
          <h3>{plain(s.title_text || s.title)}</h3>
          <Rich html={s.description_text || s.description} className="finix-text" />
        </article>
      )
    case 'icon-list':
      return (
        <ul className="finix-checklist">
          {(s.icon_list || []).map((item, i) => <li key={i}><i className={item.selected_icon?.value || item.icon?.value || 'icofont-check'} />{plain(item.text)}</li>)}
        </ul>
      )
    case 'counter':
      return (
        <div className="finix-counter">
          <strong>{s.prefix || ''}{s.ending_number || s.starting_number || 0}{s.suffix || ''}</strong>
          <span>{plain(s.title)}</span>
        </div>
      )
    case 'image-carousel':
      return (
        <div className="finix-logo-grid">
          {(s.carousel || []).map((image) => <img key={image.id || image.url} src={image.url} alt="MECHCI client" loading="lazy" />)}
        </div>
      )
    case 'testimonial-carousel':
      return (
        <div className="finix-testimonials">
          {(s.slides || s.testimonials || []).map((t, i) => (
            <article className="finix-testimonial" key={i}>
              <Rich html={t.content} className="finix-text" />
              <div className="finix-testimonial-author">
                {t.image?.url && <img src={t.image.url} alt={plain(t.name)} />}
                <div><strong>{plain(t.name)}</strong><span>{plain(t.title)}</span></div>
              </div>
            </article>
          ))}
        </div>
      )
    case 'form':
      return <DynamicForm form={formFromWidget(widget)} />
    case 'call-to-action':
      return (
        <article className="finix-iconbox finix-cta-card" style={s.bg_image?.url ? { backgroundImage: `linear-gradient(rgba(15,25,52,.88),rgba(15,25,52,.88)),url(${s.bg_image.url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
          <h3>{plain(s.title)}</h3>
          <Rich html={s.description} className="finix-text" />
        </article>
      )
    case 'icon':
      return s.selected_icon?.value ? <i className={`finix-single-icon ${s.selected_icon.value}`} /> : null
    case 'divider':
      return <div className="border-shape" />
    case 'social-icons':
      return <div className="finix-social-icons">{(s.social_icon_list || []).map((x, i) => <i key={i} className={x.social || 'icofont-share'} />)}</div>
    default:
      return null
  }
}

function formFromWidget(widget) {
  return { id: widget.id, type: 'form', settings: widget.settings }
}

export default Widget
