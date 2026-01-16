import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';

interface ButtonProps extends HTMLMotionProps<"button"> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const GentleButton = React.forwardRef<HTMLButtonElement, ButtonProps>(({
    children,
    variant = 'primary',
    size = 'md',
    className,
    isLoading,
    disabled,
    ...props
}, ref) => {

    const variants = {
        primary: "bg-surface border border-warm-gray text-text-main hover:bg-warm-gray/50 hover:border-warm-gray active:scale-[0.98]",
        secondary: "bg-warm-gray/50 text-muted-foreground hover:bg-warm-gray hover:text-text-main",
        ghost: "bg-transparent text-muted-foreground hover:bg-warm-gray/30 hover:text-text-main",
        danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs rounded-lg",
        md: "px-4 py-2 text-sm rounded-xl",
        lg: "px-6 py-3 text-base rounded-xl"
    };

    return (
        <motion.button
            ref={ref}
            disabled={disabled || isLoading}
            whileTap={{ scale: 0.98 }}
            className={twMerge(
                clsx(
                    "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-sage/20 disabled:opacity-50 disabled:cursor-not-allowed",
                    variants[variant],
                    sizes[size],
                    className
                )
            )}
            {...props}
        >
            {isLoading ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
            ) : null}
            {children as React.ReactNode}
        </motion.button>
    );
});

GentleButton.displayName = 'GentleButton';
