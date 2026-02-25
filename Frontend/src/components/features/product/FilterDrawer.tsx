'use client';

import { useState } from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
      Sheet,
      SheetContent,
      SheetHeader,
      SheetTitle,
      SheetTrigger,
} from '@/components/ui/sheet';
import { ProductFilter } from './ProductFilter';
import { useLocale } from 'next-intl';

const texts = {
      vi: {
            filter: 'Bộ lọc',
            filterProducts: 'Lọc sản phẩm',
      },
      en: {
            filter: 'Filter',
            filterProducts: 'Filter Products',
      }
};

interface SubCategory {
      id: string;
      nameVi?: string;
      nameEn?: string;
      name?: string;
}

interface FilterDrawerProps {
      subCategories?: SubCategory[];
      selectedGenreIds?: string[];
      onGenreIdsChange?: (ids: string[]) => void;
      sortBy?: string;
      onSortChange?: (sort: string) => void;
      priceRange?: [number, number];
      onPriceRangeChange?: (range: [number, number]) => void;
      onFilterReset?: () => void;
      activeFilterCount?: number;
}

export function FilterDrawer({
      subCategories = [],
      selectedGenreIds = [],
      onGenreIdsChange,
      sortBy = 'newest',
      onSortChange,
      priceRange = [0, 10000000],
      onPriceRangeChange,
      onFilterReset,
      activeFilterCount = 0,
}: FilterDrawerProps) {
      const [open, setOpen] = useState(false);
      const locale = useLocale() as 'vi' | 'en';
      const t = texts[locale] || texts.en;

      return (
            <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2 relative">
                              <Filter className="h-4 w-4" />
                              {t.filter}
                              {activeFilterCount > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                          {activeFilterCount}
                                    </span>
                              )}
                        </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[320px] sm:w-[360px] p-0 flex flex-col">
                        <SheetHeader className="border-b px-5 py-4">
                              <SheetTitle className="text-lg">{t.filterProducts}</SheetTitle>
                        </SheetHeader>
                        <div className="flex-1 overflow-y-auto px-5 py-5">
                              <ProductFilter
                                    subCategories={subCategories}
                                    selectedGenreIds={selectedGenreIds}
                                    onGenreIdsChange={onGenreIdsChange}
                                    sortBy={sortBy}
                                    onSortChange={onSortChange}
                                    priceRange={priceRange}
                                    onPriceRangeChange={onPriceRangeChange}
                                    onFilterApply={() => setOpen(false)}
                                    onFilterReset={() => {
                                          onFilterReset?.();
                                          setOpen(false);
                                    }}
                              />
                        </div>
                  </SheetContent>
            </Sheet>
      );
}
