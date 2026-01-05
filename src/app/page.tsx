'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { user, userProfile, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user && userProfile && !userProfile.hasOnboarded) {
        router.replace('/onboarding');
      } else if (user && userProfile && userProfile.hasOnboarded) {
        router.replace('/dashboard');
      }
    }
  }, [user, userProfile, loading, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
