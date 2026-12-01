import { type ComponentType } from 'react'
import { Link } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { APP_NAME } from '#/constants/branding'
import { SIGN_IN } from '#/lib/routes'
import { cn } from '#/lib/utils'
import { AppGrid } from '#/templates/AppGrid'

type PublicHeaderLinkProps = {
  label: string
  href: string
  showOnMobile?: boolean
  MobileIcon?: ComponentType<{ className?: string }>
}

export interface AppPublicHeaderProps {
  publicHeaderLinks?: PublicHeaderLinkProps[]
  enableSignIn?: boolean
}

const PublicHeaderLink = ({
  showOnMobile,
  MobileIcon,
  href,
  label,
}: PublicHeaderLinkProps) => {
  return (
    <>
      {/* Text link — hidden on mobile unless showOnMobile */}
      <a
        href={href}
        aria-label={label}
        className={cn(
          'text-sm font-medium text-primary hover:underline',
          !showOnMobile && 'hidden sm:block',
        )}
      >
        {label}
      </a>
      {/* Icon — mobile only, only when MobileIcon provided */}
      {MobileIcon && (
        <a
          href={href}
          aria-label={label}
          className={cn('text-primary sm:hidden', showOnMobile && 'hidden')}
        >
          <MobileIcon className="h-5 w-5" />
        </a>
      )}
    </>
  )
}

export const AppPublicHeader = ({
  publicHeaderLinks,
  enableSignIn = true,
}: AppPublicHeaderProps) => {
  // Nothing to show: no links and sign-in disabled.
  if (publicHeaderLinks == null && !enableSignIn) return null

  return (
    <AppGrid className="px-6 pt-2">
      <div className="col-span-full flex items-center justify-between py-2">
        <Link to="/" className="text-sm font-semibold">
          {APP_NAME}
        </Link>
        <div className="flex items-center gap-4 md:gap-8 xl:gap-10">
          {publicHeaderLinks?.map((link, index) => (
            <PublicHeaderLink key={index} {...link} />
          ))}
          {enableSignIn && (
            <Button asChild size="sm">
              <Link to={SIGN_IN}>Log in</Link>
            </Button>
          )}
        </div>
      </div>
    </AppGrid>
  )
}
