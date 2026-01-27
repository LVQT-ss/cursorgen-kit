import { BlogAdminTable } from '@/components/admin/blog/BlogAdminTable';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
    const t = await getTranslations({ locale, namespace: 'Admin' });
    return {
        title: 'Blog Management | Admin',
    };
}

export default function BlogAdminPage() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Blog Management</h2>
                <p className="text-muted-foreground">
                    Create, edit, and manage blog posts and news.
                </p>
            </div>

            <BlogAdminTable />
        </div>
    );
}
