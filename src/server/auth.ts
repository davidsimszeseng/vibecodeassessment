// IMPORTANT: server functions must return an object (or array), never
// undefined/null/a primitive. Start identifies a server function call by the
// `x-tsr-serverFn` request header; the Spaceship proxy strips it, and without it
// a non-object result is returned raw, producing no response and a 500
// ("Internal Server Error") even though the handler ran.
import { createServerFn } from '@tanstack/react-start'

import { emailSignInSchema, emailVerifyOtpSchema } from '#/schemas/auth'
import { VerificationError } from '#/server/auth/auth.error'
import {
  getOrCreateUser,
  getUser,
  issueOtp,
  verifyToken,
  type MeSelect,
} from '#/server/auth/auth.service'
import { getSession } from '#/server/auth/session'

export type { MeSelect }

/** Emails an OTP. Returns the prefix to show next to the OTP input. */
export const login = createServerFn({ method: 'POST' })
  .validator(emailSignInSchema)
  .handler(async ({ data: { email } }) => ({
    email,
    ...(await issueOtp(email)),
  }))

/** Verifies the OTP and starts a session. */
export const verifyOtp = createServerFn({ method: 'POST' })
  .validator(emailVerifyOtpSchema)
  .handler(async ({ data: { email, token } }): Promise<MeSelect> => {
    try {
      await verifyToken({ email, token })
    } catch (e) {
      // VerificationError messages are safe to show to the user.
      if (e instanceof VerificationError) throw new Error(e.message)
      throw e
    }
    const user = await getOrCreateUser(email)
    const session = await getSession()
    session.userId = user.email
    await session.save()
    return { email: user.email, name: user.name, image: user.image }
  })

export const logout = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await getSession()
  // Clear userId instead of destroying the session so other cookies are unaffected.
  delete session.userId
  await session.save()
  return { success: true }
})

/** The signed-in user, or `{ user: null }`. */
export const getMe = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ user: MeSelect | null }> => {
    const session = await getSession()
    return { user: session.userId ? await getUser(session.userId) : null }
  },
)
