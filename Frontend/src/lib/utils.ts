import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * SEO: Get alt text for images from product/category/service (nameVi or nameEn by locale)
 */
export function getImageAlt(
  item: { nameVi?: string; nameEn?: string; name?: string } | null | undefined,
  locale: 'vi' | 'en' = 'vi',
  fallback = ''
): string {
  if (!item) return fallback;
  const name = locale === 'vi'
    ? (item.nameVi || item.nameEn || item.name)
    : (item.nameEn || item.nameVi || item.name);
  return (name || fallback).trim() || (locale === 'vi' ? 'Hình ảnh sản phẩm' : 'Product image');
}

/**
 * SEO: Ensure all img tags in HTML have alt attribute (fallback to defaultAlt if missing)
 */
export function ensureImgAlt(html: string, defaultAlt: string): string {
  if (!html || !defaultAlt) return html;
  return html.replace(
    /<img(?![^>]*\balt=)([^>]*)>/gi,
    (match, rest) => `<img alt="${defaultAlt.replace(/"/g, '&quot;')}"${rest}>`
  );
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}
