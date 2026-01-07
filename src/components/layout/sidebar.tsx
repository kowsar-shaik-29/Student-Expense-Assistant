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
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { StudentFinancePalLogo } from '@/components/icons';
import { 
  LayoutDashboard, 
  Wallet, 
  CalendarCheck, 
  History, 
  LineChart, 
  User,
  LogOut,
  LifeBuoy,
  Wand2
} from 'lucide-react';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useRouter } from 'next/navigation';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/budgets', label: 'Budgets', icon: Wallet },
  { href: '/deadlines', label: 'Deadlines', icon: CalendarCheck },
  { href: '/history', label: 'History', icon: History },
  { href: '/reports', label: 'Reports', icon: LineChart },
  { href: '/auto-detect', label: 'Auto-Detect', icon: Wand2 },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const { logout } = useAuthContext();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };
  
  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <StudentFinancePalLogo className="h-8 w-8 text-primary" />
          <span className="text-lg font-semibold text-sidebar-foreground">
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
      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
           <SidebarMenuItem>
             <SidebarMenuButton tooltip={{ children: 'Support', side:'right' }}>
                <LifeBuoy />
                <span>Support</span>
             </SidebarMenuButton>
            </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} tooltip={{ children: 'Logout', side:'right' }}>
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
