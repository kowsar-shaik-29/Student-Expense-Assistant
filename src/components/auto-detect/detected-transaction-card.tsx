'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wand2, Loader2 } from "lucide-react";

interface DetectedTransactionCardProps {
    onParse: (sms: string) => void;
    loading: boolean;
}

const mockSms = 'Transaction Alert: A transaction of INR 250 was made on your card ending with 1234 at STARBUCKS.';

export function DetectedTransactionCard({ onParse, loading }: DetectedTransactionCardProps) {
    return (
        <Card>
            <CardHeader className="pb-4">
                <CardTitle>Detected Transaction</CardTitle>
                <CardDescription>A new transaction seems to have been detected via SMS.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground">
                    {mockSms}
                </div>
                 <Button
                    size="sm"
                    className="w-full"
                    onClick={() => onParse(mockSms)}
                    disabled={loading}
                >
                    {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                    )}
                    Review Transaction
                </Button>
            </CardContent>
            <CardFooter>
                 <p className="text-xs text-muted-foreground">Powered by Google AI</p>
            </CardFooter>
        </Card>
    );
}
