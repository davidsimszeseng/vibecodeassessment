import { cn } from '#/lib/utils'

/**
 * Component that controls the various grid areas according to the app's
 * responsive breakpoints (4-col mobile → 12-col md+).
 */
export const AppGrid = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'grid grid-cols-4 gap-x-2 md:grid-cols-12 lg:gap-x-4',
      className,
    )}
    {...props}
  />
)
