import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full border-3 border-neo-black bg-white px-4 py-2 text-sm font-medium shadow-[3px_3px_0px_var(--color-neo-black)] transition-all duration-100 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus:shadow-[1px_1px_0px_var(--color-neo-black)] focus:translate-x-[2px] focus:translate-y-[2px] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
