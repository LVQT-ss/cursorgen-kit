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

export function FilterDrawer() {
      const [open, setOpen] = useState(false);
      const locale = useLocale() as 'vi' | 'en';
      const t = texts[locale] || texts.en;

      return (
            <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                              <Filter className="h-4 w-4" />
                              {t.filter}
                        </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] sm:w-[350px] p-0 flex flex-col">
                        <SheetHeader className="border-b px-4 py-3">
                              <SheetTitle>{t.filterProducts}</SheetTitle>
                        </SheetHeader>
                        <div className="flex-1 overflow-y-auto px-4 py-4">
                              <ProductFilter onFilterApply={() => setOpen(false)} />
                        </div>
                  </SheetContent>
            </Sheet>
      );
}
