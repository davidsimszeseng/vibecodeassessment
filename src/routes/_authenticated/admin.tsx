import { createFileRoute } from '@tanstack/react-router'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export const Route = createFileRoute('/_authenticated/admin')({
  component: Admin,
})

function Admin() {
  const { user } = Route.useRouteContext()
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Welcome, {user.name ?? user.email}</CardTitle>
          <CardDescription>
            This page is only visible to signed-in users. Rename it by changing
            AUTHENTICATED_HOME in src/lib/routes.ts.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Signed in as {user.email}
        </CardContent>
      </Card>
    </main>
  )
}
