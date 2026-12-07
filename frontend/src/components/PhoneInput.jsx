import { useMemo } from 'react'

export const COUNTRY_CODES = [
  { code: '+91', country: 'India', iso: 'IN' },
  { code: '+971', country: 'UAE', iso: 'AE' },
  { code: '+966', country: 'Saudi Arabia', iso: 'SA' },
  { code: '+974', country: 'Qatar', iso: 'QA' },
  { code: '+968', country: 'Oman', iso: 'OM' },
  { code: '+973', country: 'Bahrain', iso: 'BH' },
  { code: '+965', country: 'Kuwait', iso: 'KW' },
  { code: '+65', country: 'Singapore', iso: 'SG' },
  { code: '+60', country: 'Malaysia', iso: 'MY' },
  { code: '+1', country: 'United States / Canada', iso: 'US' },
  { code: '+44', country: 'United Kingdom', iso: 'GB' },
  { code: '+61', country: 'Australia', iso: 'AU' },
  { code: '+49', country: 'Germany', iso: 'DE' },
  { code: '+33', country: 'France', iso: 'FR' },
  { code: '+39', country: 'Italy', iso: 'IT' },
  { code: '+34', country: 'Spain', iso: 'ES' },
  { code: '+31', country: 'Netherlands', iso: 'NL' },
  { code: '+41', country: 'Switzerland', iso: 'CH' },
  { code: '+46', country: 'Sweden', iso: 'SE' },
  { code: '+47', country: 'Norway', iso: 'NO' },
  { code: '+45', country: 'Denmark', iso: 'DK' },
  { code: '+353', country: 'Ireland', iso: 'IE' },
  { code: '+7', country: 'Russia', iso: 'RU' },
  { code: '+86', country: 'China', iso: 'CN' },
  { code: '+81', country: 'Japan', iso: 'JP' },
  { code: '+82', country: 'South Korea', iso: 'KR' },
  { code: '+852', country: 'Hong Kong', iso: 'HK' },
  { code: '+66', country: 'Thailand', iso: 'TH' },
  { code: '+84', country: 'Vietnam', iso: 'VN' },
  { code: '+62', country: 'Indonesia', iso: 'ID' },
  { code: '+63', country: 'Philippines', iso: 'PH' },
  { code: '+880', country: 'Bangladesh', iso: 'BD' },
  { code: '+94', country: 'Sri Lanka', iso: 'LK' },
  { code: '+977', country: 'Nepal', iso: 'NP' },
  { code: '+92', country: 'Pakistan', iso: 'PK' },
  { code: '+27', country: 'South Africa', iso: 'ZA' },
  { code: '+234', country: 'Nigeria', iso: 'NG' },
  { code: '+254', country: 'Kenya', iso: 'KE' },
  { code: '+20', country: 'Egypt', iso: 'EG' },
  { code: '+55', country: 'Brazil', iso: 'BR' },
  { code: '+52', country: 'Mexico', iso: 'MX' },
  { code: '+54', country: 'Argentina', iso: 'AR' },
  { code: '+64', country: 'New Zealand', iso: 'NZ' },
]

export const DEFAULT_COUNTRY_CODE = '+91'

export function splitPhone(value, fallbackCode = DEFAULT_COUNTRY_CODE) {
  const raw = String(value || '').trim()
  if (!raw) return { code: fallbackCode, number: '' }
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length)
  const match = sorted.find((c) => raw === c.code || raw.startsWith(c.code + ' ') || raw.startsWith(c.code + '-'))
  if (match) {
    const rest = raw.slice(match.code.length).replace(/^[\s-]+/, '')
    return { code: match.code, number: rest }
  }
  if (raw.startsWith('+')) {
    const space = raw.indexOf(' ')
    if (space > 0) return { code: raw.slice(0, space), number: raw.slice(space + 1).trim() }
  }
  return { code: fallbackCode, number: raw }
}

export function combinePhone(code, number) {
  const n = String(number || '').trim()
  if (!n) return ''
  return `${code || DEFAULT_COUNTRY_CODE} ${n}`.trim()
}

export default function PhoneInput({
  id,
  name,
  code,
  number,
  onCodeChange,
  onNumberChange,
  required = false,
  placeholder = 'Phone number',
  className = '',
}) {
  const options = useMemo(() => COUNTRY_CODES, [])
  return (
    <div className={`phone-input-group${className ? ` ${className}` : ''}`}>
      <select
        className="phone-code-select"
        value={code}
        onChange={(e) => onCodeChange(e.target.value)}
        aria-label="Country code"
        name={name ? `${name}_country_code` : undefined}
      >
        {options.map((c) => (
          <option key={c.iso + c.code} value={c.code} title={`${c.country} (${c.code})`}>
            {c.code} {c.iso}
          </option>
        ))}
      </select>
      <input
        id={id}
        className="phone-number-input"
        type="tel"
        name={name}
        placeholder={placeholder}
        value={number}
        onChange={(e) => onNumberChange(e.target.value)}
        required={required}
        inputMode="tel"
        autoComplete="tel-national"
        pattern="[0-9\s\-()]{6,20}"
        title="Enter a valid phone number"
      />
    </div>
  )
}
