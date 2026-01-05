'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useAuthContext } from '@/hooks/use-auth-context';
import { detectExpenseFromSMS, type DetectExpenseFromSMSOutput } from '@/ai/flows/auto-detect-expense-from-sms';
import { db } from '@/lib/firebase/client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Bot, Wand2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

const mockSmsMessages = [
  'Transaction Alert: A transaction of INR 250 was made on your card ending with 1234 at STARBUCKS.',
  'Your a/c XXXX4321 is debited for Rs.780.00 on 23-07-24 and a/c linked to VPA user@upi.',
  'INR 55.00 has been credited to your account for a UPI refund from Zomato.',
  'You have spent Rs. 1200 on your credit card for a flight booking on MakeMyTrip.',
];

export function SmsParserClient() {
  const { toast } = useToast();
  const { user } = useAuthContext();
  const [loadingSms, setLoadingSms] = useState<number | null>(null);
  const [detectedExpense, setDetectedExpense] = useState<DetectExpenseFromSMSOutput | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleParseSms = async (sms: string, index: number) => {
    setLoadingSms(index);
    try {
      const result = await detectExpenseFromSMS({ smsMessage: sms });
      setDetectedExpense(result);
      setConfirmOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Parsing Failed',
        description: 'Could not detect expense details from the message.',
      });
    } finally {
      setLoadingSms(null);
    }
  };

  const handleConfirmSave = async () => {
    if (!user || !detectedExpense) return;
    setIsSaving(true);
    try {
      
      const category = EXPENSE_CATEGORIES.some(c => c.value === detectedExpense.detectedCategory) 
        ? detectedExpense.detectedCategory 
        : 'Other';

      await addDoc(collection(db, 'expenses'), {
        amount: detectedExpense.amount,
        category: category,
        paymentMethod: 'UPI', // Default for prototype
        note: `Auto-detected: ${detectedExpense.detectedCategory}`,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success!', description: 'Expense saved from SMS.' });
      setConfirmOpen(false);
      setDetectedExpense(null);
    } catch (error) {
       console.error(error);
      toast({ variant: 'destructive', title: 'Save failed', description: 'Could not save the expense.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Alert>
        <Bot className="h-4 w-4" />
        <AlertTitle>Prototype Feature</AlertTitle>
        <AlertDescription>
          This is a simulation using a GenAI model to parse mock SMS data. Click &apos;Auto-detect&apos; to see it in action.
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader>
          <CardTitle>Simulated SMS Inbox</CardTitle>
          <CardDescription>Select an SMS to parse for expense details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockSmsMessages.map((sms, index) => (
            <div key={index} className="flex items-center justify-between gap-4 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">{sms}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleParseSms(sms, index)}
                disabled={loadingSms !== null}
              >
                {loadingSms === index ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Auto-detect
              </Button>
            </div>
          ))}
        </CardContent>
         <CardFooter>
            <p className="text-xs text-muted-foreground">Powered by Google AI</p>
        </CardFooter>
      </Card>
      {detectedExpense && (
        <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Expense</DialogTitle>
              <DialogDescription>AI has detected the following details. Please confirm to save.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-bold text-lg">${detectedExpense.amount.toFixed(2)}</span>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Transaction Type</span>
                    <Badge variant={detectedExpense.transactionType === 'Debit' ? 'destructive' : 'default'}>{detectedExpense.transactionType}</Badge>
                </div>
                 <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Detected Category</span>
                    <span className="font-medium">{detectedExpense.detectedCategory}</span>
                </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Expense
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
