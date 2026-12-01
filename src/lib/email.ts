import isEmail from 'validator/lib/isEmail'

// Domains (and their subdomains) allowed to sign in.
const ALLOWED_DOMAINS = [
  'gov.sg',
  'mohh.com.sg',
  'synapxe.sg',
  '1fss.com.sg',
  'sgh.com.sg',
  'nccs.com.sg',
  'ndcs.com.sg',
  'nhcs.com.sg',
  'nni.com.sg',
  'skh.com.sg',
  'cgh.com.sg',
  'kkh.com.sg',
  'snec.com.sg',
  'scbb.com.sg',
  'singhealth.com.sg',
  'notu.com.sg',
  'seri.com.sg',
  'upec.sg',
  'singhealthacademy.edu.sg',
  'singhealthch.com.sg',
  'ssmc.sg',
  'ndc.com.sg',
  'cris.sg',
  'nhghealth.com.sg',
  'geri.com.sg',
  'nuhs.edu.sg',
  'alpshealthcare.com.sg',
  'vanguardhealthcare.com.sg',
  'hhom.com.sg',
]

/**
 * Returns whether the passed value is a valid email on an allowed (gov) domain.
 */
export const isGovEmail = (value: unknown): boolean => {
  if (typeof value !== 'string' || !isEmail(value)) return false
  const domain = value.slice(value.lastIndexOf('@') + 1).toLowerCase()
  return ALLOWED_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))
}
