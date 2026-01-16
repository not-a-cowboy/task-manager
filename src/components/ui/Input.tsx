import React from 'react';
import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, label, error, ...props }, ref) => {
    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && (
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide ml-1">
                    {label}
                </label>
            )}
            <input
                ref={ref}
                className={twMerge(
                    clsx(
                        "w-full bg-white border border-warm-gray rounded-xl px-4 py-2.5 text-text-main placeholder:text-muted-foreground/60 transition-all focus:outline-none focus:border-sage focus:ring-4 focus:ring-sage/10",
                        error && "border-red-200 focus:border-red-400 focus:ring-red-100",
                        className
                    )
                )}
                {...props}
            />
            {error && <span className="text-xs text-red-500 ml-1">{error}</span>}
        </div>
    );
});

Input.displayName = 'Input';
