import { type ErrorComponentProps, useRouter } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'

export const ErrorFallback = ({ error, reset }: ErrorComponentProps) => {
  const router = useRouter()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4">
      <h2 className="text-xl font-semibold">Something&apos;s gone wrong</h2>
      {import.meta.env.DEV && (
        <p className="max-w-md text-center text-sm text-muted-foreground">
          {error instanceof Error ? error.message : String(error)}
        </p>
      )}
      <Button
        variant="link"
        onClick={() => {
          reset()
          void router.invalidate()
        }}
      >
        Try again
      </Button>
    </div>
  )
}
