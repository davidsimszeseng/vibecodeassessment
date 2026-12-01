import { createFileRoute } from '@tanstack/react-router'

import { AppFooter } from '#/components/AppFooter'
import { AppPublicHeader } from '#/components/AppPublicHeader'
import { LandingSection } from '#/components/landing/LandingSection'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppPublicHeader enableSignIn={false} />
      <main className="flex flex-1 flex-col">
        <LandingSection>
          {/* Agent: remove this placeholder content when you start building the user's prototype. */}
          <div className="mx-auto max-w-2xl space-y-4 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Your prototype starts here
            </h1>
            <p className="text-lg text-muted-foreground">
              Describe what you have in mind, and Spaceship will build your
              prototype based on your description. You&apos;ll see it take shape here.
            </p>
          </div>
          {/* End of placeholder content */}
        </LandingSection>
      </main>
      <div className="px-6">
        {/* DO NOT REMOVE THE FOOTER */}
        <AppFooter />
      </div>
    </div>
  )
}
