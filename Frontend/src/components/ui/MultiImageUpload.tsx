'use client';

import { useState, useRef, useCallback } from 'react';
import { storageApi } from '@/lib/api/storage.api';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ImagePlus, X, Loader2, GripVertical } from 'lucide-react';

interface MultiImageUploadProps {
      value: string[];
      onChange: (urls: string[]) => void;
      maxImages?: number;
      folder?: string;
      className?: string;
      disabled?: boolean;
}

export function MultiImageUpload({
      value = [],
      onChange,
      maxImages = 5,
      folder = 'products',
      className,
      disabled = false,
}: MultiImageUploadProps) {
      const [isUploading, setIsUploading] = useState(false);
      const [error, setError] = useState<string | null>(null);
      const inputRef = useRef<HTMLInputElement>(null);

      const handleFilesSelect = useCallback(
            async (e: React.ChangeEvent<HTMLInputElement>) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length === 0) return;

                  // Check max images limit
                  const remaining = maxImages - value.length;
                  if (remaining <= 0) {
                        setError(`Maximum ${maxImages} images allowed`);
                        return;
                  }

                  const filesToUpload = files.slice(0, remaining);

                  // Validate file types
                  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
                  const invalidFiles = filesToUpload.filter(f => !validTypes.includes(f.type));
                  if (invalidFiles.length > 0) {
                        setError('Only JPG, PNG, GIF, WebP allowed');
                        return;
                  }

                  // Validate file sizes (10MB max each)
                  const oversizedFiles = filesToUpload.filter(f => f.size > 10 * 1024 * 1024);
                  if (oversizedFiles.length > 0) {
                        setError('Each file max 10MB');
                        return;
                  }

                  setIsUploading(true);
                  setError(null);

                  try {
                        const results = await storageApi.uploadFiles(filesToUpload, folder);
                        const newUrls = results.map(r => r.url);
                        onChange([...value, ...newUrls]);
                  } catch (err: any) {
                        console.error('Upload failed:', err);
                        setError(err?.response?.data?.message || 'Upload failed');
                  } finally {
                        setIsUploading(false);
                        if (inputRef.current) inputRef.current.value = '';
                  }
            },
            [folder, onChange, value, maxImages]
      );

      const handleRemove = useCallback((index: number) => {
            const newImages = [...value];
            newImages.splice(index, 1);
            onChange(newImages);
            setError(null);
      }, [value, onChange]);

      const handleSetAsThumbnail = useCallback((index: number) => {
            if (index === 0) return;
            const newImages = [...value];
            const [img] = newImages.splice(index, 1);
            newImages.unshift(img);
            onChange(newImages);
      }, [value, onChange]);

      const canAddMore = value.length < maxImages;

      return (
            <div className={cn('space-y-3', className)}>
                  <input
                        ref={inputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        multiple
                        className="hidden"
                        onChange={handleFilesSelect}
                        disabled={disabled || isUploading || !canAddMore}
                  />

                  {/* Image Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {value.map((url, index) => (
                              <div key={url} className="relative group">
                                    <img
                                          src={url}
                                          alt={`Image ${index + 1}`}
                                          className={cn(
                                                "w-full aspect-square object-cover rounded-lg border",
                                                index === 0 && "ring-2 ring-primary"
                                          )}
                                    />
                                    {index === 0 && (
                                          <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">
                                                Main
                                          </span>
                                    )}
                                    {!disabled && (
                                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                                                {index !== 0 && (
                                                      <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => handleSetAsThumbnail(index)}
                                                            title="Set as main image"
                                                      >
                                                            <GripVertical className="w-4 h-4" />
                                                      </Button>
                                                )}
                                                <Button
                                                      type="button"
                                                      variant="destructive"
                                                      size="sm"
                                                      onClick={() => handleRemove(index)}
                                                >
                                                      <X className="w-4 h-4" />
                                                </Button>
                                          </div>
                                    )}
                              </div>
                        ))}

                        {/* Add Button */}
                        {canAddMore && (
                              <Button
                                    type="button"
                                    variant="outline"
                                    className="aspect-square w-full flex flex-col items-center justify-center gap-1 border-dashed"
                                    onClick={() => inputRef.current?.click()}
                                    disabled={disabled || isUploading}
                              >
                                    {isUploading ? (
                                          <>
                                                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                                                <span className="text-xs text-muted-foreground">Uploading...</span>
                                          </>
                                    ) : (
                                          <>
                                                <ImagePlus className="w-6 h-6 text-muted-foreground" />
                                                <span className="text-xs text-muted-foreground">Add</span>
                                          </>
                                    )}
                              </Button>
                        )}
                  </div>

                  {/* Info */}
                  <p className="text-xs text-muted-foreground">
                        {value.length}/{maxImages} images. First image is the thumbnail.
                  </p>

                  {error && <p className="text-red-500 text-xs">{error}</p>}
            </div>
      );
}
