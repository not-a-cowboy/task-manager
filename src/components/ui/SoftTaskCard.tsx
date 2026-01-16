import React from 'react';
import { type HTMLMotionProps } from 'framer-motion';
import { SoftCard } from './SoftCard';
import { GentleButton } from './GentleButton';
import { Play, ClipboardList, RefreshCw } from 'lucide-react';
import type { Task } from '../../store/types';

interface SoftTaskCardProps extends HTMLMotionProps<"div"> {
    task: Task;
    onStart: () => void;
    onSave?: () => void;
    onSwap?: () => void;
}

export const SoftTaskCard = React.forwardRef<HTMLDivElement, SoftTaskCardProps>(({
    task,
    onStart,
    onSave,
    onSwap,
    ...props
}, ref) => {
    return (
        <SoftCard ref={ref} className="p-6 h-full flex flex-col justify-between group" {...props}>
            <div className="space-y-4">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="inline-block px-3 py-1 bg-warm-gray/50 text-xs font-medium text-muted-foreground rounded-full mb-3 uppercase tracking-wider">
                            {task.energyLevel || 'Moderate'}
                        </span>
                    </div>
                    {task.status === 'in_progress' && (
                        <span className="inline-block px-3 py-1 bg-sage/20 text-sage-dark text-xs font-medium rounded-full mb-3 uppercase tracking-wider animate-pulse">
                            Focusing
                        </span>
                    )}
                </div>
                <h3 className="text-xl font-medium text-text-main leading-tight">{task.title}</h3>
                <p className="text-sm text-muted-foreground font-light">
                    {task.energyLevel === 'light' ? "This should take just a few minutes." : "No rush on this. Take your time."}
                </p>
            </div>

            <div className="pt-8 flex items-center justify-between border-t border-warm-gray/20">
                <div className="flex gap-2">
                    {onSave && (
                        <button disabled={task.status === 'in_progress'} onClick={onSave} className="p-2 text-muted-foreground hover:bg-warm-gray/30 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed" title="Save for later">
                            <ClipboardList size={18} />
                        </button>
                    )}
                    {onSwap && (
                        <button disabled={task.status === 'in_progress'} onClick={onSwap} className="p-2 text-muted-foreground hover:bg-warm-gray/30 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed" title="Swap suggestion">
                            <RefreshCw size={18} />
                        </button>
                    )}
                </div>

                {task.status !== 'in_progress' && (
                    <GentleButton onClick={onStart} className="gap-2 pl-5 pr-6 bg-sage text-white hover:bg-sage/90 border-transparent shadow-sm">
                        Start <Play size={14} fill="currentColor" />
                    </GentleButton>
                )}
                {task.status === 'in_progress' && (
                    <div className="text-xs text-sage font-medium uppercase tracking-widest px-4 py-2 opacity-80">
                        In Progress
                    </div>
                )}
            </div>
        </SoftCard>
    );
});

SoftTaskCard.displayName = 'SoftTaskCard';
