'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useAuthContext } from '@/hooks/use-auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Wallet, CalendarClock, BotMessageSquare } from 'lucide-react';

const features = [
  {
    icon: <Wallet className="h-6 w-6" />,
    title: 'Track Expenses',
    description: 'Easily log your daily spending to see where your money goes.',
  },
  {
    icon: <CalendarClock className="h-6 w-6" />,
    title: 'Manage Deadlines',
    description: 'Never miss a payment. Keep track of fees, bills, and due dates.',
  },
  {
    icon: <BotMessageSquare className="h-6 w-6" />,
    title: 'Auto-Detect (Prototype)',
    description: 'Simulate parsing SMS to automatically categorize your transactions.',
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading } = useAuthContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCompleteOnboarding = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { hasOnboarded: true });
      router.replace('/dashboard');
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      setIsSubmitting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to Student Finance Pal!</CardTitle>
          <CardDescription>Your personal assistant for managing student finances.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-center text-muted-foreground">Here's a quick look at what you can do:</p>
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="flex-shrink-0 text-primary">{feature.icon}</div>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleCompleteOnboarding} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Get Started
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
