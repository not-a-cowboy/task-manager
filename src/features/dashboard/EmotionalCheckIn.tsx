// import React from 'react'; // React 17+ JSX transform
import { useStore } from '../../store/useStore';
import { SoftCard } from '../../components/ui/SoftCard';
import { GentleButton } from '../../components/ui/GentleButton';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import type { Emotion } from '../../store/types';

const emotions: { id: Emotion; label: string; color: string; micro: string }[] = [
    { id: 'calm', label: 'Calm', color: 'bg-blue-100 text-blue-700 border-blue-200', micro: "Let's keep things light." },
    { id: 'low_energy', label: 'Low Energy', color: 'bg-warm-gray text-muted-foreground border-warm-gray', micro: "We'll move slowly." },
    { id: 'focused', label: 'Focused', color: 'bg-sage/30 text-emerald-800 border-sage/50', micro: "We'll protect your attention." },
    { id: 'overwhelmed', label: 'Overwhelmed', color: 'bg-orange-100 text-orange-800 border-orange-200', micro: "We'll make this smaller." },
];

interface Props {
    onBegin: () => void;
}

export const EmotionalCheckIn = ({ onBegin }: Props) => {
    const { currentEmotion, setEmotion } = useStore();
    const selectedEmotionData = emotions.find(e => e.id === currentEmotion);

    return (
        <SoftCard className="relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="text-lg font-medium text-text-main mb-2">How are you arriving today?</h3>
                <p className="text-sm text-muted-foreground mb-6">Take a moment to check in. No pressure to perform.</p>

                <div className="flex flex-wrap gap-3">
                    {emotions.map((emotion) => {
                        const isActive = currentEmotion === emotion.id;
                        return (
                            <motion.button
                                key={emotion.id}
                                onClick={() => setEmotion(emotion.id)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={clsx(
                                    "px-4 py-2.5 rounded-xl border transition-all text-sm font-medium",
                                    isActive
                                        ? `shadow-sm ring-2 ring-offset-1 ring-sage/20 ${emotion.color}`
                                        : "bg-transparent border-warm-gray/60 text-muted-foreground hover:bg-warm-gray/30"
                                )}
                            >
                                {emotion.label}
                            </motion.button>
                        );
                    })}
                </div>

                <AnimatePresence>
                    {currentEmotion && selectedEmotionData && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="mt-8 pt-6 border-t border-warm-gray/50"
                        >
                            <p className="text-muted-foreground text-sm italic mb-6">
                                "{selectedEmotionData.micro}"
                            </p>

                            <div className="flex items-center gap-4">
                                <GentleButton
                                    onClick={onBegin}
                                    className="bg-sage text-white hover:bg-sage/90 border-transparent shadow-md hover:shadow-lg"
                                >
                                    Begin gently
                                </GentleButton>

                                <button className="text-sm text-muted-foreground hover:text-text-main transition-colors px-2">
                                    Not right now
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Gentle background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-sage/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        </SoftCard>
    );
};
