import { useRouter } from '@tanstack/react-router'

import notFoundImage from '#/assets/404.svg'
import { Button } from '#/components/ui/button'

export const NotFound = () => {
  const router = useRouter()

  return (
    <div className="flex h-screen w-full flex-col">
      <div className="flex flex-1 items-end justify-center bg-muted px-4">
        <img
          style={{ maxWidth: '100%' }}
          aria-hidden
          width={283}
          height={240}
          src={notFoundImage}
          alt="404 image"
        />
      </div>
      <div className="flex flex-1 flex-col items-center justify-between px-4 py-[4.5rem]">
        <div className="flex flex-col items-center gap-3">
          <h1 className="text-xl font-semibold">
            This page could not be found
          </h1>
          <Button variant="link" onClick={() => router.history.back()}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
