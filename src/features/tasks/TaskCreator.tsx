import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GentleButton } from '../../components/ui/GentleButton';
import { SoftCard } from '../../components/ui/SoftCard';
import { useStore } from '../../store/useStore';
import { X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import type { EnergyLevel, Task } from '../../store/types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export const TaskCreator = ({ isOpen, onClose }: Props) => {
    const { addTask } = useStore();
    const [title, setTitle] = useState('');
    const [energyLevel, setEnergyLevel] = useState<EnergyLevel>('moderate'); // Default to moderate
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        const newTask: Task = {
            id: uuidv4(),
            title: title.trim(),
            energyLevel,
            status: 'pending',
            createdAt: Date.now(),
        };

        addTask(newTask);
        setShowSuccess(true);
        setTimeout(() => {
            setShowSuccess(false);
            setTitle('');
            setEnergyLevel('moderate');
            onClose();
        }, 800);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-white/80 backdrop-blur-sm"
            >
                <div
                    className="absolute inset-0"
                    onClick={onClose}
                />

                <SoftCard className="w-full max-w-md relative z-10 p-8 shadow-xl border-warm-gray">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-muted-foreground hover:text-text-main transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <h2 className="text-xl font-medium text-text-main mb-6">Add a gentle task</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <input
                                autoFocus
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="What needs doing?"
                                className="w-full text-lg bg-transparent border-0 border-b border-warm-gray px-0 py-2 focus:ring-0 focus:border-sage placeholder:text-muted-foreground/40 text-text-main transition-colors"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-xs uppercase tracking-widest text-muted-foreground">Energy Level</label>
                            <div className="flex gap-2">
                                {(['light', 'moderate', 'heavy'] as EnergyLevel[]).map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setEnergyLevel(p)}
                                        className={`px-3 py-1.5 rounded-lg text-sm transition-all border ${energyLevel === p
                                            ? 'bg-sage/10 border-sage text-text-main font-medium shadow-sm'
                                            : 'bg-transparent border-warm-gray/60 text-muted-foreground hover:bg-warm-gray/30'
                                            }`}
                                    >
                                        {p.charAt(0).toUpperCase() + p.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <GentleButton
                                type="button"
                                variant="ghost"
                                onClick={onClose}
                            >
                                Cancel
                            </GentleButton>
                            <GentleButton
                                type="submit"
                                disabled={!title.trim() || showSuccess}
                                className="bg-sage text-white hover:bg-sage/90 border-transparent min-w-[80px]"
                            >
                                {showSuccess ? 'Saved' : 'Save'}
                            </GentleButton>
                        </div>
                    </form>
                </SoftCard>
            </motion.div>
        </AnimatePresence>
    );
};
