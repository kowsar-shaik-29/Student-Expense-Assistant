'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { StudentFinancePalLogo } from '@/components/icons';
import { UserNav } from '@/components/layout/user-nav';
import { ModeToggle } from './mode-toggle';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Menu, LifeBuoy } from 'lucide-react';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useRouter } from 'next/navigation';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/budgets', label: 'Budgets' },
  { href: '/deadlines', label: 'Deadlines' },
  { href: '/history', label: 'History' },
  { href: '/reports', label: 'Reports' },
  { href: '/auto-detect', label: 'Auto-Detect' },
  { href: '/profile', label: 'Profile' },
];

export default function AppHeader() {
  const pathname = usePathname();
  const { logout } = useAuthContext();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
        <StudentFinancePalLogo className="h-6 w-6" />
        <span className="">Finance Pal</span>
      </Link>
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6 flex-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'transition-colors hover:text-foreground',
              pathname.startsWith(item.href) ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2">
            <Button variant="ghost" size="sm">
                <LifeBuoy className="h-4 w-4 mr-2" />
                Support
            </Button>
        </div>
        <ModeToggle />
        <UserNav />
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left">
                <nav className="grid gap-6 text-lg font-medium">
                    <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold">
                        <StudentFinancePalLogo className="h-6 w-6" />
                        <span>Finance Pal</span>
                    </Link>
                    {menuItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'transition-colors hover:text-foreground',
                                pathname.startsWith(item.href) ? 'text-foreground' : 'text-muted-foreground'
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                     <Button variant="ghost">
                        <LifeBuoy className="h-4 w-4 mr-2" />
                        Support
                    </Button>
                </nav>
            </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
