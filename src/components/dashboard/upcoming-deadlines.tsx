'use client';

import type { Deadline } from '@/lib/types';
import { format, isWithinInterval, addDays, isPast } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { DeadlineActions } from '@/components/deadlines/deadline-actions';
import { Skeleton } from '../ui/skeleton';
import { Timestamp } from 'firebase/firestore';


function toDate(timestamp: any): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  if (timestamp && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  return new Date(); // Fallback
}


function isToday(date: Date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
}

function DeadlineItem({ deadline }: { deadline: Deadline }) {
    const dueDate = toDate(deadline.dueDate);
    const now = new Date();
    const isUpcoming = isWithinInterval(dueDate, { start: now, end: addDays(now, 7) });
    const isOverdue = isPast(dueDate) && !isToday(dueDate);

    return (
        <div className="flex items-start gap-4 group">
            <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{deadline.title}</p>
                    {isUpcoming && <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">Upcoming</Badge>}
                    {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">Due: {format(dueDate, 'PPP')}</p>
            </div>
            <div className="text-right">
                {deadline.amount && <p className="font-semibold">₹{deadline.amount.toFixed(2)}</p>}
            </div>
            <DeadlineActions deadline={deadline} />
        </div>
    );
}

interface UpcomingDeadlinesProps {
    deadlines: Deadline[];
    loading: boolean;
}

export default function UpcomingDeadlines({ deadlines, loading }: UpcomingDeadlinesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Deadlines</CardTitle>
        <CardDescription>Unpaid deadlines, sorted by due date.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
                 <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        ) : deadlines.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-8">
            <p className="mb-2">No upcoming deadlines.</p>
            <p className="text-sm">You're all caught up!</p>
          </div>
        ) : (
          <ScrollArea className="h-72">
            <div className="space-y-6 pr-4">
              {deadlines.map(deadline => <DeadlineItem key={deadline.id} deadline={deadline} />)}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
