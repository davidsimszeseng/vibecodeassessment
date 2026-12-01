import { env } from '#/env'
import { createLogger } from '#/lib/logger'

const logger = createLogger('mail')

/**
 * Parameters for sending transactional emails via Spaceship project services.
 */
export type SendMailParams = {
  /** Email address of the recipient */
  recipient: string
  /** Subject line of the email */
  subject: string
  /** HTML or plain text content of the email body */
  body: string
  cc?: string | Array<string>
  bcc?: string | Array<string>
  /** Format: `App Name <info@postman.gov.sg>` — the address must be info@postman.gov.sg */
  from?: string
  replyTo?: string
}

/**
 * Sends a transactional email using Spaceship project services.
 *
 * If SPACESHIP_PROJECT_SERVICES_API_BASE_URL or _KEY is not configured, logs
 * the email instead of sending it.
 *
 * @throws {Error} When the backend proxy request fails
 */
export const sendMail = async (params: SendMailParams): Promise<void> => {
  const baseUrl = env.SPACESHIP_PROJECT_SERVICES_API_BASE_URL
  const apiKey = env.SPACESHIP_PROJECT_SERVICES_API_KEY
  if (!baseUrl || !apiKey) {
    logger.warn(
      { mail: params },
      'SPACESHIP_PROJECT_SERVICES_API_KEY missing, logging mail instead of sending',
    )
    return
  }

  const response = await fetch(`${baseUrl}/email/send`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  })

  if (!response.ok) {
    let message = `HTTP error! status: ${response.status} ${response.statusText}`
    try {
      const data = (await response.json()) as { message?: string }
      if (data.message) message = data.message
    } catch {
      // body wasn't JSON, keep the generic message
    }
    logger.error(
      { recipient: params.recipient, message },
      'failed to send mail',
    )
    throw new Error(message)
  }
}
