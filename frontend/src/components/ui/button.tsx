import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-bold uppercase tracking-wider transition-all duration-100 cursor-pointer border-3 border-neo-black disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-neo-pink text-neo-black shadow-[4px_4px_0px_var(--color-neo-black)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--color-neo-black)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
        secondary:
          'bg-neo-yellow text-neo-black shadow-[4px_4px_0px_var(--color-neo-black)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--color-neo-black)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
        outline:
          'bg-white text-neo-black shadow-[4px_4px_0px_var(--color-neo-black)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--color-neo-black)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
        destructive:
          'bg-neo-red text-white shadow-[4px_4px_0px_var(--color-neo-black)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--color-neo-black)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none',
        ghost: 'border-transparent shadow-none hover:bg-neo-yellow/30',
        link: 'border-transparent shadow-none underline-offset-4 hover:underline text-neo-pink',
      },
      size: {
        default: 'h-10 px-6 py-2',
        sm: 'h-8 px-4 text-xs',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
