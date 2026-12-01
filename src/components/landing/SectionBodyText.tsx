import { type PropsWithChildren } from 'react'

import { cn } from '#/lib/utils'

export const SectionBodyText = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => {
  return (
    <p className={cn('text-base text-muted-foreground', className)}>
      {children}
    </p>
  )
}
