import { getVisitorId } from '#/lib/analytics'

const MODAL_ID = '__spaceship_survey_modal__'

// Derive the survey base URL from the prototype hostname.
// Prototypes are hosted at `<id>.on.<base-domain>`, so stripping the
// `<id>.on.` prefix gives the platform domain (e.g. spaceship.gov.sg).
const getSurveyBaseUrl = (): string | null => {
  if (typeof window !== 'undefined') {
    const match = window.location.hostname.match(/\.on\.(.+)$/)
    if (match) return `https://${match[1]}/prototype-survey`
  }

  return null
}

/**
 * Renders a modal overlay with an embedded survey iframe.
 * Reads the visitor ID (_vid cookie) and current URL to pass as query params.
 * The modal is dismissed on backdrop click or when the survey iframe sends a
 * `{ type: 'survey_complete' }` or `{ type: 'survey_close' }` postMessage.
 *
 * Usage:
 *   showUserSurvey('clxyz123')
 */
export const showUserSurvey = (surveyId: string): void => {
  if (typeof window === 'undefined') return

  // Prevent duplicate modals
  if (document.getElementById(MODAL_ID)) return

  const baseURL = getSurveyBaseUrl()
  if (!baseURL) return

  const visitorId = getVisitorId()
  const ref = window.location.href

  const params = new URLSearchParams({ ref })
  if (visitorId) params.set('vid', visitorId)

  const iframeSrc = `${baseURL}/${surveyId}?${params.toString()}`

  // Build modal DOM
  const backdrop = document.createElement('div')
  backdrop.id = MODAL_ID
  Object.assign(backdrop.style, {
    position: 'fixed',
    inset: '0',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '9999',
  })

  const container = document.createElement('div')
  Object.assign(container.style, {
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    width: 'min(600px, 90vw)',
    height: 'min(80vh, 700px)',
    position: 'relative',
  })

  const iframe = document.createElement('iframe')
  iframe.src = iframeSrc
  iframe.title = 'Survey'
  Object.assign(iframe.style, {
    width: '100%',
    height: '100%',
    border: 'none',
  })

  container.appendChild(iframe)
  backdrop.appendChild(container)
  document.body.appendChild(backdrop)

  const close = () => {
    backdrop.remove()
    window.removeEventListener('message', onMessage)
  }

  const onMessage = (event: MessageEvent) => {
    if (typeof event.data !== 'object') return
    if (
      event.data.type === 'survey-complete' ||
      event.data.type === 'survey_complete'
    ) {
      setTimeout(close, 3000)
    } else if (event.data.type === 'survey_close') {
      close()
    }
  }

  // Close on backdrop click (but not on the iframe itself)
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close()
  })

  window.addEventListener('message', onMessage)
}
