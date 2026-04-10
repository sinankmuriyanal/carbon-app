'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { MobileNav } from './MobileNav'
import { signOut } from '@/app/auth/actions'
import { SubscriptionTier } from '@/types'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':              'Dashboard',
  '/dashboard/upload':       'Upload Bills',
  '/dashboard/calculations': 'Calculations',
  '/dashboard/reports':      'Reports',
  '/dashboard/billing':      'Billing',
  '/dashboard/settings':     'Settings',
}

const TIER_BADGE: Record<SubscriptionTier, { label: string; className: string }> = {
  free:     { label: 'Free',     className: 'bg-muted text-muted-foreground' },
  starter:  { label: 'Starter',  className: 'bg-blue-100 text-blue-700' },
  business: { label: 'Business', className: 'bg-primary/10 text-primary' },
}

interface Props {
  email: string
  companyName: string | null
  tier: SubscriptionTier
}

export function HeaderClient({ email, companyName, tier }: Props) {
  const pathname = usePathname()
  const title = PAGE_TITLES[pathname] ?? 'Dashboard'
  const initials = (companyName ?? email)
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const badge = TIER_BADGE[tier]

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
      <MobileNav />

      <div className="flex-1">
        <h1 className="font-semibold text-base">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className={badge.className}>{badge.label}</Badge>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                  {initials || '?'}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm font-medium">{companyName ?? 'My account'}</p>
              <p className="text-xs text-muted-foreground font-normal truncate">{email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/billing">Billing</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <form action={signOut}>
                <button type="submit" className="w-full text-left text-destructive">
                  Sign out
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
