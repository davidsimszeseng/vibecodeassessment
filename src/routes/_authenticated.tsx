import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

import { AppNavbar } from '#/components/AppNavbar'
import { SIGN_IN } from '#/lib/routes'
import { getMe } from '#/server/auth'
import { getMyAccess } from '#/server/apps'

// Pathless layout: every route under `_authenticated/` requires a signed-in
// user. The check runs on the server (session cookie), on every navigation.
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const { user } = await getMe()
    if (!user) {
      throw redirect({ to: SIGN_IN, search: { callbackUrl: location.href } })
    }
    const { access } = await getMyAccess()
    if (!access) {
      throw redirect({ to: SIGN_IN, search: { callbackUrl: location.href } })
    }
    return { user, access }
  },
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { user, access } = Route.useRouteContext()
  return (
    <div className="relative flex min-h-screen flex-col bg-muted">
      <AppNavbar user={user} access={access} />
      <div className="flex flex-1">
        <Outlet />
      </div>
    </div>
  )
}
