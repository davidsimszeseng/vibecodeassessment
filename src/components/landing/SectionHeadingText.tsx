import { type PropsWithChildren } from 'react'

import { cn } from '#/lib/utils'

export const SectionHeadingText = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => {
  return (
    <h2
      className={cn(
        'text-3xl font-bold tracking-tight text-foreground md:text-4xl',
        className,
      )}
    >
      {children}
    </h2>
  )
}
