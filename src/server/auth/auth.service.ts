import { TZDate } from '@date-fns/tz'
import { format } from 'date-fns/format'

import { APP_NAME } from '#/constants/branding'
import { env } from '#/env'
import { createLogger } from '#/lib/logger'
import { sendMail } from '#/lib/mail'
import { User, VerificationToken } from '#/models'
import { ensureDatabase } from '#/server/db'
import { VerificationError } from './auth.error'
import {
  compareHash,
  createTokenHash,
  createVfnPrefix,
  createVfnToken,
} from './auth.util'

const logger = createLogger('auth')

const MAX_ATTEMPTS = 5

/** Issues an OTP for `email`, stores its hash and emails it. */
export async function issueOtp(email: string): Promise<{ otpPrefix: string }> {
  await ensureDatabase()
  const expires = new TZDate(
    Date.now() + env.OTP_EXPIRY * 1000,
    'Asia/Singapore',
  )
  const token = createVfnToken()
  const otpPrefix = createVfnPrefix()
  const hashedToken = createTokenHash(token, email)

  const data = {
    token: hashedToken,
    expires: expires.toISOString(),
    attempts: 0,
  }
  if (await VerificationToken.exists(email)) {
    await VerificationToken.update(email, undefined, data)
  } else {
    await VerificationToken.create({ email, ...data })
  }

  await sendMail({
    subject: `Sign in to ${APP_NAME}`,
    body: `Your OTP is ${otpPrefix}-<b>${token}</b>. It will expire on ${format(
      expires,
      'dd MMM yyyy, h:mmaaa',
    )}.
      Please use this to login to your account.
      <p>If your OTP does not work, please request for a new one.</p>`,
    recipient: email,
  })

  logger.info({ email }, 'otp issued')
  return { otpPrefix }
}

/** Checks `token` against the stored hash; consumes it on success. */
export async function verifyToken({
  token,
  email,
}: {
  token: string
  email: string
}): Promise<void> {
  await ensureDatabase()
  try {
    const original = await VerificationToken.get(email)
    if (!original) throw new VerificationError('Invalid login email')

    const updated = await VerificationToken.update(email, undefined, {
      attempts: (original.attempts || 0) + 1,
    })
    if (!updated) {
      throw new VerificationError('Failed to update verification token')
    }
    if ((updated.attempts || 0) > MAX_ATTEMPTS) {
      throw new VerificationError('Too many attempts')
    }
    if (
      (updated.expires && new Date(updated.expires).valueOf() < Date.now()) ||
      !compareHash(token, email, updated.token)
    ) {
      throw new VerificationError('Token is invalid or has expired')
    }

    await VerificationToken.delete(email)
  } catch (error) {
    if (error instanceof VerificationError) throw error
    logger.error({ err: error }, 'verification failed unexpectedly')
    throw new VerificationError('Verification failed')
  }
}

/** Returns the user for `email`, creating it on first sign-in. */
export async function getOrCreateUser(email: string) {
  await ensureDatabase()
  const existing = await User.get(email)
  if (existing) return existing
  const user = await User.create({
    email,
    name: email.split('@')[0] ?? 'unknown',
  })
  if (!user) throw new Error('Error creating user')
  return user
}

export type MeSelect = {
  email: string
  name?: string | null
  image?: string | null
}

export async function getUser(email: string): Promise<MeSelect | null> {
  await ensureDatabase()
  const user = await User.get(email)
  if (!user) return null
  return { email: user.email, name: user.name, image: user.image }
}
