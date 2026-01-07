'use client';

import Link from 'next/link';
import { StudentFinancePalLogo } from '@/components/icons';
import { UserNav } from '@/components/layout/user-nav';
import { useAuthContext } from '@/hooks/use-auth-context';
import Loading from '../loading';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <StudentFinancePalLogo className="h-6 w-6" />
        <span>Student Expense Assistant</span>
      </Link>
      <div className="flex-1" />
      <UserNav />
    </header>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
     if (!loading && !user) {
        router.replace('/login');
     }
  }, [user, loading, router]);


  if (loading || !user) {
    return <Loading />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
}
