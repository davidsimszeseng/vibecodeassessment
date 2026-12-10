import { Link, useRouter } from '@tanstack/react-router'

import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { APP_NAME } from '#/constants/branding'
import { AUTHENTICATED_HOME, SIGN_IN } from '#/lib/routes'
import { logout, type MeSelect } from '#/server/auth'
import type { Access } from '#/types/apps'

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

export const AppNavbar = ({
  user,
  access,
}: {
  user: MeSelect
  access: Access
}) => {
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    await router.invalidate()
    await router.navigate({ to: SIGN_IN })
  }

  return (
    <div className="flex-none">
      <div className="flex w-full items-center justify-between border-b border-border bg-white px-4 py-1.5 md:px-6 lg:px-8">
        <nav className="flex items-center gap-4 text-sm sm:gap-6">
          <Link
            to={AUTHENTICATED_HOME}
            className="font-semibold no-underline hover:no-underline"
          >
            {APP_NAME}
          </Link>
          <Link
            to="/apps"
            activeOptions={{ exact: true }}
            className="text-muted-foreground no-underline hover:text-foreground [&.active]:font-medium [&.active]:text-foreground"
          >
            My apps
          </Link>
          {access.isIT && (
            <>
              <Link
                to="/review"
                className="text-muted-foreground no-underline hover:text-foreground [&.active]:font-medium [&.active]:text-foreground"
              >
                All apps
              </Link>
              <Link
                to="/summary"
                className="text-muted-foreground no-underline hover:text-foreground [&.active]:font-medium [&.active]:text-foreground"
              >
                Summary
              </Link>
            </>
          )}
        </nav>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="User menu"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Avatar className="h-8 w-8 bg-secondary">
                <AvatarImage
                  src={user.image ?? undefined}
                  alt={user.name ?? ''}
                />
                <AvatarFallback className="bg-secondary text-xs">
                  {user.name ? getInitials(user.name) : '?'}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleLogout}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
