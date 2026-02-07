'use client';

import { useState, useRef, useCallback } from 'react';
import { storageApi } from '@/lib/api/storage.api';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ImagePlus, X, Loader2 } from 'lucide-react';

interface ImageUploadProps {
      value?: string;
      onChange: (url: string) => void;
      folder?: string;
      className?: string;
      disabled?: boolean;
}

export function ImageUpload({
      value,
      onChange,
      folder = 'products',
      className,
      disabled = false,
}: ImageUploadProps) {
      const [isUploading, setIsUploading] = useState(false);
      const [error, setError] = useState<string | null>(null);
      const inputRef = useRef<HTMLInputElement>(null);

      const handleFileSelect = useCallback(
            async (e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  // Validate file type
                  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
                  if (!validTypes.includes(file.type)) {
                        setError('Invalid file type. Only JPG, PNG, GIF, WebP allowed.');
                        return;
                  }

                  // Validate file size (10MB max)
                  if (file.size > 10 * 1024 * 1024) {
                        setError('File too large. Max 10MB.');
                        return;
                  }

                  setIsUploading(true);
                  setError(null);

                  try {
                        const result = await storageApi.uploadFile(file, folder);
                        onChange(result.url);
                  } catch (err: any) {
                        console.error('Upload failed:', err);
                        setError(err?.response?.data?.message || 'Upload failed');
                  } finally {
                        setIsUploading(false);
                        // Reset input
                        if (inputRef.current) inputRef.current.value = '';
                  }
            },
            [folder, onChange]
      );

      const handleRemove = useCallback(() => {
            onChange('');
            setError(null);
      }, [onChange]);

      return (
            <div className={cn('space-y-2', className)}>
                  <input
                        ref={inputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={handleFileSelect}
                        disabled={disabled || isUploading}
                  />

                  {value ? (
                        <div className="relative inline-block">
                              <img
                                    src={value}
                                    alt="Preview"
                                    className="w-40 h-40 object-cover rounded-lg border"
                              />
                              {!disabled && (
                                    <button
                                          type="button"
                                          onClick={handleRemove}
                                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                    >
                                          <X className="w-4 h-4" />
                                    </button>
                              )}
                        </div>
                  ) : (
                        <Button
                              type="button"
                              variant="outline"
                              className="w-40 h-40 flex flex-col items-center justify-center gap-2 border-dashed"
                              onClick={() => inputRef.current?.click()}
                              disabled={disabled || isUploading}
                        >
                              {isUploading ? (
                                    <>
                                          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                                          <span className="text-sm text-muted-foreground">Uploading...</span>
                                    </>
                              ) : (
                                    <>
                                          <ImagePlus className="w-8 h-8 text-muted-foreground" />
                                          <span className="text-sm text-muted-foreground">Upload Image</span>
                                    </>
                              )}
                        </Button>
                  )}

                  {error && <p className="text-red-500 text-xs">{error}</p>}
            </div>
      );
}
