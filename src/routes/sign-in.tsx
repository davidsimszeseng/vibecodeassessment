import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { SignInForm } from '#/components/auth/SignInForm'
import { safeCallbackUrl } from '#/lib/url'
import { getMe } from '#/server/auth'

export const Route = createFileRoute('/sign-in')({
  validateSearch: z.object({ callbackUrl: z.string().optional() }),
  beforeLoad: async ({ search }) => {
    if ((await getMe()).user) {
      throw redirect({ href: safeCallbackUrl(search.callbackUrl) })
    }
  },
  component: SignIn,
})

function SignIn() {
  const { callbackUrl } = Route.useSearch()
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="hidden bg-secondary md:flex lg:flex-1" />
      <div className="flex flex-1 items-center justify-center px-6 py-12 lg:w-[42%] lg:flex-none">
        <div className="w-full max-w-sm">
          <SignInForm callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  )
}
