import { useState, useEffect, useMemo } from 'react';
import { EmotionalCheckIn } from './EmotionalCheckIn';
import { TaskSuggestions } from './TaskSuggestions';
import { TaskCreator } from '../tasks/TaskCreator';
import { FocusMode } from '../focus/FocusMode';
import { CompletionScreen } from '../focus/CompletionScreen';
import { SettingsPage } from '../settings/SettingsPage';
import { useStore } from '../../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings2 } from 'lucide-react';
import { generateDashboardMessage } from '../../lib/emotional-engine';
import type { Task } from '../../store/types';

export const Dashboard = () => {
    const { tasks, enterFocusMode, exitFocusMode, recoverFocusSession, currentEmotion, focusState, moodHistory, focusSessions, preferences } = useStore();
    const [viewState, setViewState] = useState<'arrival' | 'suggestions' | 'settings'>('arrival');
    const [isCreatorOpen, setIsCreatorOpen] = useState(false);
    const [showCompletion, setShowCompletion] = useState(false);

    // Recovery check on mount
    useEffect(() => {
        recoverFocusSession();
    }, [recoverFocusSession]);

    // Derived state: Is there a task currently in focus?
    const isFocusActive = focusState !== 'idle' && focusState !== 'completed' && focusState !== 'abandoned';

    // Emotional Feedback Message
    const feedbackMessage = useMemo(() => {
        return generateDashboardMessage(moodHistory, focusSessions, preferences);
    }, [moodHistory, focusSessions, preferences]);

    // Effect to switch to suggestions if we already have an emotion logged (skip arrival)
    useEffect(() => {
        if (currentEmotion && viewState === 'arrival') {
            setViewState('suggestions');
        }
    }, [currentEmotion, viewState]);

    const handleStartTask = (task: Task) => {
        enterFocusMode(task.id);
    };

    // Completion handling
    useEffect(() => {
        if (focusState === 'completed') {
            setShowCompletion(true);
        }
    }, [focusState]);

    const handleRest = () => {
        exitFocusMode(); // State -> idle
        setShowCompletion(false);
        setViewState('suggestions');
    };

    const handleOneMore = () => {
        exitFocusMode(); // State -> idle
        setShowCompletion(false);
        setViewState('suggestions');
    };

    if (viewState === 'settings') {
        return <SettingsPage onBack={() => setViewState('suggestions')} />;
    }

    return (
        <div className="space-y-8 max-w-2xl mx-auto pt-12 pb-20 relative px-6 md:px-0">
            {!isFocusActive && (
                <header className="flex items-start justify-between mb-12">
                    <div className="space-y-2">
                        <h2 className="text-4xl font-semibold text-text-main tracking-tight">Good Morning</h2>
                        {feedbackMessage ? (
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-muted-foreground text-lg font-light text-sage-dark/80"
                            >
                                {feedbackMessage}
                            </motion.p>
                        ) : (
                            <p className="text-muted-foreground text-xl font-light">Let's find some calm today.</p>
                        )}
                    </div>
                    {viewState === 'suggestions' && (
                        <button
                            onClick={() => setViewState('settings')}
                            className="p-2 text-muted-foreground hover:text-text-main hover:bg-warm-gray/30 rounded-full transition-colors"
                        >
                            <Settings2 size={20} />
                        </button>
                    )}
                </header>
            )}

            <AnimatePresence mode="wait">
                {viewState === 'arrival' && !isFocusActive ? (
                    <motion.div
                        key="arrival"
                        exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
                        className="w-full"
                    >
                        <EmotionalCheckIn onBegin={() => setViewState('suggestions')} />
                    </motion.div>
                ) : (
                    <motion.div
                        key="suggestions"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        className="w-full"
                    >
                        <TaskSuggestions
                            onAddTask={() => setIsCreatorOpen(true)}
                            onStartTask={handleStartTask}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex justify-center mt-12">
                {/* Footer or quiet message if needed */}
                {viewState === 'suggestions' && tasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length === 0 && (
                    <p className="text-sm text-muted-foreground/60 italic">The river is quiet.</p>
                )}
            </div>

            <TaskCreator isOpen={isCreatorOpen} onClose={() => setIsCreatorOpen(false)} />

            <AnimatePresence>
                {isFocusActive && (
                    <FocusMode />
                )}
                {showCompletion && (
                    <CompletionScreen
                        onRest={handleRest}
                        onOneMore={handleOneMore}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};
