import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { AppNavbar } from '#/components/AppNavbar'
import { SIGN_IN } from '#/lib/routes'
import { getMe } from '#/server/auth'

// Pathless layout: every route under `_authenticated/` requires a signed-in
// user. The check runs on the server (session cookie), on every navigation.
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const { user } = await getMe()
    if (!user) {
      throw redirect({ to: SIGN_IN, search: { callbackUrl: location.href } })
    }
    return { user }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext()
  return (
    <div className="relative flex min-h-screen flex-col bg-muted">
      <AppNavbar user={user} />
      <div className="flex flex-1">
        <Outlet />
      </div>
    </div>
  )
}
