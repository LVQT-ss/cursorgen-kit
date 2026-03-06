'use client';

import { useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

// Default deposit rate (1 USD = 10,000 VND)
// This is intentionally lower than market rate to compensate for PayPal withdrawal fees
const DEFAULT_DEPOSIT_RATE = 10000;

/**
 * Fetches the public settings from the API (cached for 5 minutes)
 */
function usePublicSettings() {
      return useQuery({
            queryKey: ['public-settings'],
            queryFn: async () => {
                  const res = await apiClient.get<any>('/settings/public');
                  return res.data || res;
            },
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 30 * 60 * 1000,   // 30 minutes
            retry: 1,
      });
}

/**
 * Hook that returns a formatPrice function based on locale.
 * - locale 'vi': displays price in VND (original)
 * - locale 'en': converts VND to USD using deposit rate, displays in USD
 *
 * Usage:
 *   const { formatPrice } = useFormatPrice();
 *   formatPrice(250000) → "250.000₫" (vi) or "$25.00" (en)
 */
export function useFormatPrice() {
      const locale = useLocale();
      const { data: settings } = usePublicSettings();

      const depositRate: number = settings?.['currency.depositRate'] || DEFAULT_DEPOSIT_RATE;

      const formatPrice = (amountVnd: number): string => {
            if (!amountVnd && amountVnd !== 0) return '';

            if (locale === 'en') {
                  // Convert VND to USD using deposit rate
                  const usd = amountVnd / depositRate;
                  return new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                  }).format(usd);
            }

            // Vietnamese: show VND
            return new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                  maximumFractionDigits: 0,
            }).format(amountVnd);
      };

      // Compact format for small spaces (e.g., "30K", "1.5Tr", "$25")
      const formatPriceCompact = (amountVnd: number): string => {
            if (!amountVnd && amountVnd !== 0) return '0đ';

            if (locale === 'en') {
                  const usd = amountVnd / depositRate;
                  return new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        notation: 'compact',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 1,
                  }).format(usd);
            }

            // Custom Vietnamese compact format
            const abs = Math.abs(amountVnd);
            const sign = amountVnd < 0 ? '-' : '';

            if (abs >= 1_000_000_000) {
                  // Billions: 1.5Tỷ
                  const val = abs / 1_000_000_000;
                  const formatted = val % 1 === 0 ? val.toFixed(0) : val.toFixed(1);
                  return `${sign}${formatted}Tỷ`;
            }
            if (abs >= 1_000_000) {
                  // Millions: 1Tr, 1.5Tr, 10Tr
                  const val = abs / 1_000_000;
                  const formatted = val % 1 === 0 ? val.toFixed(0) : val.toFixed(1);
                  return `${sign}${formatted}Tr`;
            }
            if (abs >= 1_000) {
                  // Thousands: 30K, 500K
                  const val = abs / 1_000;
                  const formatted = val % 1 === 0 ? val.toFixed(0) : val.toFixed(1);
                  return `${sign}${formatted}K`;
            }

            return `${sign}${abs}đ`;
      };

      // Format wallet balance (same logic but semantic name)
      const formatBalance = formatPrice;

      // Force-format as VND regardless of locale
      const formatAsVnd = (amountVnd: number): string => {
            if (!amountVnd && amountVnd !== 0) return '';
            return new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                  maximumFractionDigits: 0,
            }).format(amountVnd);
      };

      // Force-format VND amount as USD regardless of locale (converts using depositRate)
      const formatAsUsd = (amountVnd: number): string => {
            if (!amountVnd && amountVnd !== 0) return '';
            const usd = amountVnd / depositRate;
            return new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
            }).format(usd);
      };

      return {
            formatPrice,
            formatPriceCompact,
            formatBalance,
            formatAsVnd,
            formatAsUsd,
            depositRate,
            locale,
            isUsd: locale === 'en',
      };
}

/**
 * Standalone format function (for non-hook contexts like utils)
 * Requires locale and depositRate as parameters
 */
export function formatPriceByLocale(
      amountVnd: number,
      locale: string,
      depositRate: number = DEFAULT_DEPOSIT_RATE
): string {
      if (!amountVnd && amountVnd !== 0) return '';

      if (locale === 'en') {
            const usd = amountVnd / depositRate;
            return new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
            }).format(usd);
      }

      return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            maximumFractionDigits: 0,
      }).format(amountVnd);
}
