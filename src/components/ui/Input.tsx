// src/components/ui/Input.tsx
import React from 'react';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm 
                    text-gray-900 placeholder-gray-500 
                    ${className}`}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';