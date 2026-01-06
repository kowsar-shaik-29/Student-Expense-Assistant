'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LayoutDashboard, BotMessageSquare } from 'lucide-react';
import { StudentFinancePalLogo } from '@/components/icons';
import { UserNav } from '@/components/layout/user-nav';
import { useAuthContext } from '@/hooks/use-auth-context';
import Loading from '../loading';


const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/auto-detect', label: 'Auto-Detect', icon: BotMessageSquare },
];


function Header() {
    const pathname = usePathname();
    return (
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
             <Link href="/" className="flex items-center gap-2 font-semibold">
                <StudentFinancePalLogo className="h-6 w-6" />
                <span>Finance Pal</span>
            </Link>
            <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
                {menuItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn("transition-colors hover:text-foreground",
                         pathname === item.href || (item.href === '/dashboard' && pathname === '/') ? 'text-foreground' : 'text-muted-foreground'
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
            <div className="flex-1" />
            <UserNav />
        </header>
    );
}


export default function MainLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuthContext();

    if (loading) {
        return <Loading />;
    }

    if (!user) {
        // This should be handled by the root page.tsx redirect, but as a fallback
        return null;
    }
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col min-h-screen">
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </>
  );
}
