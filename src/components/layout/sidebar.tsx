'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { useAuthContext } from '@/hooks/use-auth-context';
import { StudentFinancePalLogo } from '@/components/icons';
import { LayoutDashboard, BotMessageSquare } from 'lucide-react';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/auto-detect', label: 'Auto-Detect', icon: BotMessageSquare },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const { user, loading } = useAuthContext();
  
  // Don't render sidebar for auth or onboarding pages
  if (loading || !user) {
    return null;
  }
  
  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <StudentFinancePalLogo className="h-8 w-8 text-primary" />
          <span className="text-lg font-semibold text-foreground">
            Finance Pal
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={{ children: item.label, side:'right' }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
