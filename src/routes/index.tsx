import { Link, createFileRoute } from '@tanstack/react-router'
import { ClipboardCheck, FileText, Mail } from 'lucide-react'

import { AppFooter } from '#/components/AppFooter'
import { AppPublicHeader } from '#/components/AppPublicHeader'
import { LandingSection } from '#/components/landing/LandingSection'
import { Button } from '#/components/ui/button'
import { APP_NAME } from '#/constants/branding'
import { AUTHENTICATED_HOME, SIGN_IN } from '#/lib/routes'
import { getMe } from '#/server/auth'

export const Route = createFileRoute('/')({
  loader: () => getMe(),
  component: Home,
})

const STEPS = [
  {
    icon: FileText,
    title: 'Register your app',
    body: 'Share what the app does, the data it handles and the services it uses. Attach supporting documents.',
  },
  {
    icon: ClipboardCheck,
    title: 'IT assesses it',
    body: 'IT goes through a standard checklist covering security, data protection, code quality and infrastructure.',
  },
  {
    icon: Mail,
    title: 'Get a decision',
    body: 'You are emailed at each step. If changes are needed, update your registration and resubmit.',
  },
]

function Home() {
  const { user } = Route.useLoaderData()
  return (
    <div className="flex min-h-screen flex-col">
      <AppPublicHeader enableSignIn={!user} />
      <main className="flex flex-1 flex-col">
        <LandingSection>
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              {APP_NAME}
            </h1>
            <p className="text-lg text-muted-foreground">
              Register a vibe-coded app and get it assessed by IT, so you know
              whether it is safe to deploy.
            </p>
            <Button asChild size="lg">
              <Link to={user ? AUTHENTICATED_HOME : SIGN_IN}>
                {user ? 'Go to my apps' : 'Sign in to register an app'}
              </Link>
            </Button>
          </div>
          <ol className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="rounded-lg border bg-card p-5">
                <Icon className="mb-3 size-6 text-primary" />
                <h2 className="font-semibold">
                  {index + 1}. {title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </LandingSection>
      </main>
      <div className="px-6">
        {/* DO NOT REMOVE THE FOOTER */}
        <AppFooter />
      </div>
    </div>
  )
}
