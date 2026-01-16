import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GentleButton } from '../../components/ui/GentleButton';
import { X } from 'lucide-react';
import { useStore } from '../../store/useStore';

const radius = 120;
const stroke = 4;
const normalizedRadius = radius - stroke * 2;
const circumference = normalizedRadius * 2 * Math.PI;

export const FocusMode = () => {
    const {
        activeFocusTaskId,
        tasks,
        focusState,
        focusTimer,
        startFocusTimer,
        pauseFocusTimer,
        resumeFocusTimer,
        completeFocusSession,
        abandonFocusSession,
        tickTimer
    } = useStore();

    const [durationChoice, setDurationChoice] = useState(25); // Default 25 min

    const activeTask = tasks.find(t => t.id === activeFocusTaskId);

    // Timer Effect
    useEffect(() => {
        if (focusState !== 'active') return;
        const interval = setInterval(() => {
            tickTimer();
        }, 1000);
        return () => clearInterval(interval);
    }, [focusState, tickTimer]);

    if (!activeTask) return null;

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const strokeDashoffset = focusTimer
        ? circumference - (focusTimer.remaining / focusTimer.duration) * circumference
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-warm-white flex flex-col items-center justify-between p-8 select-none"
        >
            {/* Top Area: Task Details */}
            <div className="w-full max-w-xl text-center pt-8 space-y-2">
                <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-muted-foreground uppercase tracking-widest font-medium"
                >
                    {focusState === 'preparing' ? "Preparing to Focus" : "Focusing on"}
                </motion.p>
                <motion.h2
                    layoutId="task-title"
                    className="text-2xl md:text-3xl font-medium text-text-main leading-tight line-clamp-2"
                >
                    {activeTask.title}
                </motion.h2>
            </div>

            {/* Center Area: Timer & Progress */}
            <div className="flex-1 flex flex-col items-center justify-center w-full relative">
                <AnimatePresence mode='wait'>
                    {focusState === 'preparing' ? (
                        <motion.div
                            key="preparing"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col items-center gap-8"
                        >
                            <div className="flex items-center gap-4">
                                {[15, 25, 45].map((mins) => (
                                    <button
                                        key={mins}
                                        onClick={() => setDurationChoice(mins)}
                                        className={`w-16 h-16 rounded-full flex items-center justify-center text-lg transition-all ${durationChoice === mins
                                            ? 'bg-sage text-white shadow-lg scale-110'
                                            : 'bg-warm-gray text-muted-foreground hover:bg-sage/10'
                                            }`}
                                    >
                                        {mins}
                                    </button>
                                ))}
                            </div>
                            <p className="text-muted-foreground font-light">minutes</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="timer"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="relative flex items-center justify-center"
                        >
                            {/* SVG Progress Ring */}
                            <svg
                                height={radius * 2}
                                width={radius * 2}
                                className="transform -rotate-90"
                            >
                                <circle
                                    stroke="#E7E5E4" // warm-gray-200 equivalent
                                    strokeWidth={stroke}
                                    fill="transparent"
                                    r={normalizedRadius}
                                    cx={radius}
                                    cy={radius}
                                />
                                <circle
                                    stroke="#A3B18A" // sage
                                    strokeWidth={stroke}
                                    strokeDasharray={circumference + ' ' + circumference}
                                    style={{ strokeDashoffset, transition: 'stroke-dashoffset 1s linear' }}
                                    strokeLinecap="round"
                                    fill="transparent"
                                    r={normalizedRadius}
                                    cx={radius}
                                    cy={radius}
                                />
                            </svg>

                            {/* Timer Text */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-5xl font-mono font-light text-text-main tabular-nums">
                                    {focusTimer ? formatTime(focusTimer.remaining) : "0:00"}
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Area: Actions */}
            <div className="w-full max-w-sm pb-8 space-y-6">
                {focusState === 'preparing' && (
                    <div className="flex flex-col gap-4">
                        <GentleButton
                            onClick={() => startFocusTimer(durationChoice * 60)}
                            className="w-full py-4 text-lg bg-sage text-white hover:bg-sage/90 shadow-md justify-center"
                        >
                            Begin Focus
                        </GentleButton>
                        <button
                            onClick={abandonFocusSession}
                            className="text-muted-foreground hover:text-text-main text-sm py-2 mx-auto block"
                        >
                            Back
                        </button>
                    </div>
                )}

                {focusState === 'active' && (
                    <div className="flex flex-col gap-6">
                        <GentleButton
                            onClick={pauseFocusTimer}
                            className="w-full py-4 text-lg bg-text-main text-white hover:bg-text-main/90 justify-center shadow-lg"
                        >
                            Pause
                        </GentleButton>
                        <div className="flex justify-between px-4">
                            <button
                                onClick={() => completeFocusSession()}
                                className="text-sage font-medium text-sm hover:text-sage-dark transition-colors"
                            >
                                Finish Early
                            </button>
                        </div>
                    </div>
                )}

                {focusState === 'paused' && (
                    <div className="flex flex-col gap-6">
                        <GentleButton
                            onClick={resumeFocusTimer}
                            className="w-full py-4 text-lg bg-sage text-white hover:bg-sage/90 justify-center shadow-lg"
                        >
                            Resume
                        </GentleButton>
                        <div className="flex justify-center px-4">
                            <button
                                onClick={abandonFocusSession}
                                className="text-muted-foreground/70 hover:text-red-400 text-sm transition-colors flex items-center gap-2"
                            >
                                <X size={14} /> Exit Session
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};
