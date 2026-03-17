'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import {
  Save,
  Eye,
  Edit,
  Upload,
  Image as ImageIcon,
  ArrowLeft,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';

interface PostEditorProps {
  initialData?: {
    id?: number;
    title: string;
    content: string;
    excerpt: string;
    coverImage: string;
    category: string;
    tags: string[];
    published: boolean;
  };
  mode: 'create' | 'edit';
}

const CATEGORIES = [
  'React',
  'Next.js',
  'JavaScript',
  'TypeScript',
  'CSS',
  'Node.js',
  'Database',
  'DevOps',
  'General',
];

export default function PostEditor({ initialData, mode }: PostEditorProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [category, setCategory] = useState(initialData?.category || '');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [published, setPublished] = useState(initialData?.published || false);
  const [tagInput, setTagInput] = useState('');
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setCoverImage(res.url);
    } catch (err: any) {
      setError('Image upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleInsertImage = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploading(true);
      try {
        const res = await api.uploadImage(file);
        setContent(
          content + `\n\n![${file.name}](${res.url})\n\n`,
        );
      } catch (err: any) {
        setError('Image upload failed');
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleSave = async (asDraft = false) => {
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    setSaving(true);
    setError('');

    const postData = {
      title,
      content,
      excerpt,
      coverImage,
      category,
      tags,
      published: asDraft ? false : published,
    };

    try {
      if (mode === 'edit' && initialData?.id) {
        await api.updatePost(initialData.id, postData);
      } else {
        await api.createPost(postData);
      }
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-neo-bg">
      {/* Editor Header */}
      <header className="border-b-3 border-neo-black bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Link href="/admin">
              <Button variant="ghost" size="sm">
                <ArrowLeft size={16} /> Back
              </Button>
            </Link>
            <h1 className="text-lg font-bold">
              {mode === 'create' ? 'New Tutorial' : 'Edit Tutorial'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreview(!preview)}
            >
              {preview ? <Edit size={14} /> : <Eye size={14} />}
              {preview ? 'Edit' : 'Preview'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleSave(true)}
              disabled={saving}
            >
              Save Draft
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPublished(true);
                handleSave(false);
              }}
              disabled={saving}
            >
              <Save size={14} />
              {saving ? 'Saving...' : 'Publish'}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-6">
        {error && (
          <div className="mb-6 flex items-center gap-2 border-3 border-neo-black bg-neo-red/20 p-3 text-sm font-semibold text-neo-red">
            {error}
            <button onClick={() => setError('')} className="ml-auto">
              <X size={16} />
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Main Editor */}
          <div className="space-y-6">
            {/* Title */}
            <div>
              <Input
                placeholder="Tutorial title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xl font-bold"
              />
            </div>

            {/* Excerpt */}
            <div>
              <Label className="mb-2 block">Excerpt</Label>
              <Input
                placeholder="Brief description of this tutorial..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>

            {/* Content */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label>Content (Markdown)</Label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleInsertImage}
                    disabled={uploading}
                  >
                    <ImageIcon size={14} />
                    {uploading ? 'Uploading...' : 'Insert Image'}
                  </Button>
                </div>
              </div>

              {preview ? (
                <Card>
                  <CardContent className="p-6">
                    <article className="tutorial-content">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight, rehypeRaw]}
                      >
                        {content}
                      </ReactMarkdown>
                    </article>
                  </CardContent>
                </Card>
              ) : (
                <Textarea
                  placeholder={`Write your tutorial content in Markdown...

# Getting Started

In this tutorial, we'll learn how to...

## Step 1: Setup

First, install the dependencies:

\`\`\`bash
npm install something
\`\`\`

## Step 2: Implementation

Now let's write the code:

\`\`\`javascript
const example = "hello world";
console.log(example);
\`\`\``}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[500px] font-mono text-sm"
                />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Cover Image */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cover Image</CardTitle>
              </CardHeader>
              <CardContent>
                {coverImage ? (
                  <div className="relative mb-3">
                    <img
                      src={coverImage}
                      alt="Cover"
                      className="w-full border-2 border-neo-black object-cover"
                      style={{ maxHeight: '200px' }}
                    />
                    <button
                      onClick={() => setCoverImage('')}
                      className="absolute right-1 top-1 border-2 border-neo-black bg-white p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="neo-input flex cursor-pointer flex-col items-center justify-center p-8 text-center"
                  >
                    <Upload size={24} className="mb-2 text-gray-400" />
                    <span className="text-sm text-gray-500">
                      Click to upload
                    </span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <div className="mt-2">
                  <Input
                    placeholder="Or paste image URL..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Category */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat === category ? '' : cat)}
                      className={`neo-btn px-3 py-1 text-xs ${category === cat ? 'bg-neo-pink' : 'bg-white'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    className="text-sm"
                  />
                  <Button variant="outline" size="sm" onClick={handleAddTag}>
                    Add
                  </Button>
                </div>
                {tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1"
                        >
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Publish Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <button
                    onClick={() => setPublished(false)}
                    className={`neo-btn flex-1 px-3 py-2 text-xs ${!published ? 'bg-neo-yellow' : 'bg-white'}`}
                  >
                    Draft
                  </button>
                  <button
                    onClick={() => setPublished(true)}
                    className={`neo-btn flex-1 px-3 py-2 text-xs ${published ? 'bg-neo-green' : 'bg-white'}`}
                  >
                    Published
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
