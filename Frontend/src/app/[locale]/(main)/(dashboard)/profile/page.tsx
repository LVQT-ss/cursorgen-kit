import { ProfileForm } from '@/components/features/user/ProfileForm';

export default function ProfilePage() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Profile</h3>
                <p className="text-sm text-muted-foreground">
                    Update your personal information.
                </p>
            </div>
            <ProfileForm />
        </div>
    );
}
