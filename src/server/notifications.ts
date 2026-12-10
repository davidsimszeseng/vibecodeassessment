import { APP_NAME } from '#/constants/branding'
import { createLogger } from '#/lib/logger'
import { sendMail } from '#/lib/mail'

const logger = createLogger('notifications')

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Sends the email to each recipient. Returns false if any send failed; never throws. */
export async function notify(
  recipients: string[],
  subject: string,
  bodyHtml: string,
): Promise<boolean> {
  const results = await Promise.all(
    recipients.map(async (recipient) => {
      try {
        await sendMail({
          recipient,
          subject,
          body: bodyHtml,
          from: `${APP_NAME} <info@postman.gov.sg>`,
        })
        return true
      } catch (err) {
        logger.error({ err, recipient }, 'failed to send notification')
        return false
      }
    }),
  )
  return results.every(Boolean)
}
