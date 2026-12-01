import { type FC, type PropsWithChildren } from 'react'

import { cn } from '#/lib/utils'
import { AppGrid } from '#/templates/AppGrid'

interface LandingSectionProps extends PropsWithChildren {
  className?: string
}

export const LandingSection: FC<LandingSectionProps> = ({
  children,
  className,
}) => {
  return (
    <AppGrid className={cn('px-6', className)}>
      <div className="col-span-full py-14 md:col-start-2 md:col-end-12 md:py-22">
        {children}
      </div>
    </AppGrid>
  )
}
