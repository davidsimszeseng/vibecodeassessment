import { createFileRoute } from '@tanstack/react-router'

import { RegistrationForm } from '#/components/apps/RegistrationForm'

export const Route = createFileRoute('/_authenticated/apps/new')({
  component: NewApp,
})

function NewApp() {
  const { user } = Route.useRouteContext()
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">Register an app</h1>
        <p className="text-sm text-muted-foreground">
          Tell IT about your app so it can be assessed for deployment. You can
          save a draft and come back later.
        </p>
      </div>
      <RegistrationForm documents={[]} defaultEmail={user.email} />
    </main>
  )
}
