import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center border-2 border-neo-black px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0px_var(--color-neo-black)] transition-all',
  {
    variants: {
      variant: {
        default: 'bg-neo-pink text-neo-black',
        secondary: 'bg-neo-yellow text-neo-black',
        blue: 'bg-neo-blue text-neo-black',
        green: 'bg-neo-green text-neo-black',
        outline: 'bg-white text-neo-black',
        destructive: 'bg-neo-red text-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
