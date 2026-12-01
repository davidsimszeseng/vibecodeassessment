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

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

export const AppNavbar = ({ user }: { user: MeSelect }) => {
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    await router.invalidate()
    await router.navigate({ to: SIGN_IN })
  }

  return (
    <div className="flex-none">
      <div className="flex w-full items-center justify-between border-b border-border bg-white px-4 py-1.5 md:px-6 lg:px-8">
        <Link
          to={AUTHENTICATED_HOME}
          className="mx-auto text-sm font-medium no-underline hover:no-underline sm:mx-0"
        >
          {APP_NAME}
        </Link>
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
