'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useEffect, useId } from 'react';
import { storageApi } from '@/lib/api/storage.api';
import { toast } from 'sonner';
import 'react-quill-new/dist/quill.snow.css';

/* eslint-disable @typescript-eslint/no-explicit-any */
const ReactQuill = dynamic(() => import('react-quill-new'), { 
    ssr: false,
    loading: () => <div className="h-64 flex items-center justify-center bg-muted/20 border border-input rounded-md animate-pulse">Loading Editor...</div>
});

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

// Store quill instances by container ID
const quillInstances: Record<string, any> = {};

export function RichTextEditor({ value, onChange, placeholder, className = '' }: RichTextEditorProps) {
    const editorId = useId().replace(/:/g, '-');
    const containerId = `rte-${editorId}`;

    // After mount, capture the quill instance from the DOM
    useEffect(() => {
        const timer = setTimeout(() => {
            const container = document.getElementById(containerId);
            if (container) {
                const qlEditor = container.querySelector('.ql-editor');
                const qlContainer = container.querySelector('.ql-container');
                if (qlContainer && (qlContainer as any).__quill) {
                    quillInstances[containerId] = (qlContainer as any).__quill;
                }
            }
        }, 1000);
        return () => {
            clearTimeout(timer);
            delete quillInstances[containerId];
        };
    }, [containerId]);

    // Custom image upload handler
    const imageHandler = useCallback(() => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            if (file.size > 10 * 1024 * 1024) {
                toast.error('Image must be smaller than 10MB');
                return;
            }

            try {
                toast.loading('Uploading image...', { id: 'img-upload' });
                const result = await storageApi.uploadFile(file, 'blog');
                toast.success('Image uploaded!', { id: 'img-upload' });

                // Try to get quill instance and insert image
                const quill = quillInstances[containerId];
                if (quill) {
                    const range = quill.getSelection(true);
                    quill.insertEmbed(range?.index ?? 0, 'image', result.url);
                    quill.setSelection((range?.index ?? 0) + 1);
                } else {
                    // Fallback: append to value
                    onChange(value + `<p><img src="${result.url}" alt="uploaded image" /></p>`);
                }
            } catch (error) {
                toast.error('Failed to upload image', { id: 'img-upload' });
                console.error('Image upload error:', error);
            }
        };
    }, [containerId, onChange, value]);

    const modules = useMemo(() => ({
        toolbar: {
            container: [
                [{ header: [1, 2, 3, 4, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ color: [] }, { background: [] }],
                [{ align: [] }],
                [{ list: 'ordered' }, { list: 'bullet' }],
                [{ indent: '-1' }, { indent: '+1' }],
                ['link', 'image', 'video', 'blockquote'],
                ['clean']
            ],
            handlers: {
                image: imageHandler
            }
        },
    }), [imageHandler]);

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'color', 'background',
        'align',
        'list', 'bullet', 'indent',
        'link', 'image', 'video', 'blockquote'
    ];

    return (
        <div id={containerId} className={`rich-text-editor ${className}`}>
            <ReactQuill 
                theme="snow"
                value={value}
                onChange={onChange}
                modules={modules}
                formats={formats}
                placeholder={placeholder || 'Write content here...'}
                className="bg-background rounded-md"
            />
            <style jsx global>{`
                .rich-text-editor .ql-container {
                    min-height: 400px;
                    font-size: 16px;
                    border-bottom-left-radius: 0.375rem;
                    border-bottom-right-radius: 0.375rem;
                }
                .rich-text-editor .ql-toolbar {
                    border-top-left-radius: 0.375rem;
                    border-top-right-radius: 0.375rem;
                    background-color: var(--muted);
                    flex-wrap: wrap;
                }
                .rich-text-editor .ql-editor {
                    min-height: 400px;
                    line-height: 1.8;
                }
                .rich-text-editor .ql-editor img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.75rem;
                    margin: 1rem auto;
                    display: block;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                .rich-text-editor .ql-editor h1 {
                    font-size: 2rem;
                    font-weight: 700;
                    margin-top: 1.5rem;
                    margin-bottom: 0.75rem;
                }
                .rich-text-editor .ql-editor h2 {
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin-top: 1.25rem;
                    margin-bottom: 0.5rem;
                }
                .rich-text-editor .ql-editor h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-top: 1rem;
                    margin-bottom: 0.5rem;
                }
                .rich-text-editor .ql-editor blockquote {
                    border-left: 4px solid #3b82f6;
                    background: #eff6ff;
                    padding: 0.75rem 1rem;
                    border-radius: 0 0.5rem 0.5rem 0;
                    margin: 1rem 0;
                }
                .rich-text-editor .ql-snow .ql-tooltip {
                    z-index: 100;
                }
                .dark .rich-text-editor .ql-snow .ql-stroke {
                    stroke: #cbd5e1;
                }
                .dark .rich-text-editor .ql-snow .ql-fill {
                    fill: #cbd5e1;
                }
                .dark .rich-text-editor .ql-snow .ql-picker {
                    color: #cbd5e1;
                }
                .dark .rich-text-editor .ql-snow .ql-picker-options {
                    background-color: hsl(var(--popover));
                    border-color: hsl(var(--border));
                }
                .dark .rich-text-editor .ql-container.ql-snow {
                    border-color: hsl(var(--border));
                }
                .dark .rich-text-editor .ql-toolbar.ql-snow {
                    border-color: hsl(var(--border));
                    background: hsl(var(--muted));
                }
                .dark .rich-text-editor .ql-editor blockquote {
                    background: rgba(59, 130, 246, 0.1);
                    border-left-color: #60a5fa;
                }
            `}</style>
        </div>
    );
}
