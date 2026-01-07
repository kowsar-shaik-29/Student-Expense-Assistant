import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
    // Mock data for prototype
    const profile = {
        name: 'Valued Student',
        email: 'student@example.com',
        rewardPoints: 1337,
        badge: 'Gold',
        memberSince: 'January 2024'
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Your Profile</h1>
                <p className="text-muted-foreground">
                    View your details, rewards, and manage settings.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{profile.name}</CardTitle>
                    <CardDescription>{profile.email}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Reward Points</h3>
                        <p className="text-2xl font-bold">{profile.rewardPoints}</p>
                    </div>
                     <div className="rounded-lg border p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Current Badge</h3>
                        <p className="text-2xl font-bold">{profile.badge}</p>
                    </div>
                     <div className="rounded-lg border p-4 md:col-span-2">
                        <h3 className="text-sm font-medium text-muted-foreground">Member Since</h3>
                        <p className="text-lg font-semibold">{profile.memberSince}</p>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>Manage your application settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <h4 className="font-medium">Export Data</h4>
                            <p className="text-sm text-muted-foreground">Download your expense data.</p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">Export as PDF</Button>
                            <Button variant="outline" size="sm">Export as CSV</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
