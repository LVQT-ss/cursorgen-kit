import * as React from 'react';
import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[120px] w-full border-3 border-neo-black bg-white px-4 py-3 text-sm font-medium shadow-[3px_3px_0px_var(--color-neo-black)] transition-all duration-100 placeholder:text-gray-400 focus:shadow-[1px_1px_0px_var(--color-neo-black)] focus:translate-x-[2px] focus:translate-y-[2px] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
