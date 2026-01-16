import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SoftCardProps extends HTMLMotionProps<"div"> {
    children: React.ReactNode;
    className?: string;
    // onClick is inherited from HTMLMotionProps
    hover?: boolean;
}

export const SoftCard = React.forwardRef<HTMLDivElement, SoftCardProps>(({ children, className, onClick, hover = false, ...props }, ref) => {
    return (
        <motion.div
            ref={ref}
            onClick={onClick}
            whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
            className={twMerge(
                clsx(
                    "bg-white rounded-xl shadow-sm border border-warm-gray/50 p-6",
                    hover && "cursor-pointer hover:shadow-md hover:border-warm-gray transition-all",
                    className
                )
            )}
            {...props}
        >
            {children}
        </motion.div>
    );
});

SoftCard.displayName = 'SoftCard';
