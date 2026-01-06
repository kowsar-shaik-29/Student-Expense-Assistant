'use client';

import { useAuthContext } from '@/hooks/use-auth-context';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from '@/components/layout/user-nav';

export default function Header() {
  const { user, loading } = useAuthContext();
  
  // Don't render the header if we are not logged in or still loading
  if (loading || !user) {
    return null;
  }
  
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
       <div className="md:hidden">
         <SidebarTrigger />
       </div>
      <div className="flex-1" />
      <UserNav />
    </header>
  );
}
