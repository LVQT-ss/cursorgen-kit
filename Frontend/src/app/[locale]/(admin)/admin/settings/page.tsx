import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export const metadata = {
    title: 'Settings | Admin Portal',
    description: 'System settings',
};

export default function AdminSettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">System Settings</h3>
                <p className="text-sm text-muted-foreground">
                    Configure global application settings.
                </p>
            </div>
            <Separator />

            <div className="space-y-8">
                <div className="grid gap-4 max-w-xl">
                    <div className="grid gap-2">
                        <Label htmlFor="site-name">Site Name</Label>
                        <Input id="site-name" defaultValue="DailyAcc247" disabled />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="support-email">Support Email</Label>
                        <Input id="support-email" defaultValue="support@dailyacc247.com" disabled />
                    </div>
                </div>

                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-yellow-800 dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-200">
                    <p className="text-sm font-medium">
                        Settings module is in read-only mode for development.
                    </p>
                </div>

                <Button disabled>Save Changes</Button>
            </div>
        </div>
    );
}
