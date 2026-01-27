import { BlogEditorForm } from '@/components/admin/blog/BlogEditorForm';

export default function NewBlogPostPage() {
    return (
        <div className="space-y-6">
            <BlogEditorForm mode="CREATE" />
        </div>
    );
}
