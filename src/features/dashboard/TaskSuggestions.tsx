

import { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { SoftTaskCard } from '../../components/ui/SoftTaskCard';
import { GentleButton } from '../../components/ui/GentleButton';
import { Plus, Coffee } from 'lucide-react'; // Added Coffee for Rest icon
import { motion } from 'framer-motion';

import type { Task, EnergyLevel, Emotion } from '../../store/types';

interface Props {
    onAddTask?: () => void;
    onStartTask?: (task: Task) => void;
}

const MOOD_ENERGY_MAP: Record<Emotion, EnergyLevel[]> = {
    'calm': ['light', 'moderate'],
    'low_energy': ['light'],
    'focused': ['moderate', 'heavy'],
    'overwhelmed': ['light']
};

const ENERGY_RANK: Record<EnergyLevel, number> = {
    'light': 1,
    'moderate': 2,
    'heavy': 3
};

export const TaskSuggestions = ({ onAddTask, onStartTask }: Props) => {
    const { currentEmotion, tasks } = useStore();

    const suggestedTasks = useMemo(() => {
        if (!currentEmotion) return [];

        // 1. Mood -> Energy Mapping
        const allowedEnergy = MOOD_ENERGY_MAP[currentEmotion];

        return tasks
            // 2. Step 1: Remove unavailable tasks (Strict: only active)
            .filter(t => t.status === 'pending' || t.status === 'in_progress')
            // 2. Step 2: Filter by energy compatibility
            .filter(t => allowedEnergy.includes(t.energyLevel))
            // 2. Step 3: Sort by kindness
            .sort((a, b) => {
                // Light tasks first
                if (a.energyLevel !== b.energyLevel) {
                    return ENERGY_RANK[a.energyLevel] - ENERGY_RANK[b.energyLevel];
                }
                // Older tasks first (createdAt ASC)
                if (a.createdAt !== b.createdAt) {
                    return a.createdAt - b.createdAt;
                }
                // Tasks without descriptions first (lighter cognitive load)
                const aHasDesc = !!a.description;
                const bHasDesc = !!b.description;
                if (aHasDesc !== bHasDesc) {
                    return aHasDesc ? 1 : -1; // No desc comes first
                }
                return 0;
            })
            // 2. Step 4: Limit results
            .slice(0, (currentEmotion === 'focused' || currentEmotion === 'calm') ? 2 : 1);
    }, [currentEmotion, tasks]);

    return (
        <div className="w-full">
            <header className="mb-6 flex items-baseline justify-between">
                <h3 className="text-lg font-medium text-text-main">Suggested for you</h3>
                <span className="text-sm text-muted-foreground">Based on your energy</span>
            </header>

            {suggestedTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {suggestedTasks.map((task, index) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <SoftTaskCard
                                task={task}
                                onStart={() => onStartTask?.(task)}
                            />
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 border border-dashed border-warm-gray rounded-2xl bg-warm-white/50">
                    <p className="text-text-main font-medium text-lg mb-2">Nothing fits your energy right now.</p>
                    <p className="text-muted-foreground text-sm mb-8 font-light max-w-xs mx-auto">
                        That's completely okay. You can add something small, or just rest.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <GentleButton onClick={onAddTask} variant="secondary" className="gap-2 w-full sm:w-auto justify-center">
                            <Plus size={16} /> Create a light task
                        </GentleButton>
                        <span className="text-xs text-muted-foreground uppercase tracking-widest font-medium">or</span>
                        <GentleButton
                            variant="ghost"
                            className="gap-2 text-sage hover:text-sage-dark hover:bg-sage/10 w-full sm:w-auto justify-center"
                            onClick={() => { /* Ideally this would trigger a 'Rest' mode or just close suggestions */ }}
                        >
                            <Coffee size={16} /> Rest for a moment
                        </GentleButton>
                    </div>
                </div>
            )}

            {suggestedTasks.length > 0 && (
                <div className="mt-8 text-center">
                    <button className="text-sm text-muted-foreground hover:text-text-main transition-colors underline underline-offset-4 decoration-warm-gray/50">
                        See all pending tasks
                    </button>
                </div>
            )}
        </div>
    );
};
