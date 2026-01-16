import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { generateCompletionMessage } from '../../lib/emotional-engine';

interface Props {
    onRest: () => void;
    onOneMore: () => void;
}

export const CompletionScreen = ({ onRest }: Props) => {
    const { focusState, preferences } = useStore();
    const [message, setMessage] = useState<string | null>(null);

    const isCompleted = focusState === 'completed';

    useEffect(() => {
        // Generate message based on actual outcome
        const outcome = isCompleted ? 'completed' : 'abandoned';
        setMessage(generateCompletionMessage(outcome, preferences));

        // Auto-dismiss after 4s (slightly longer to read message)
        const timer = setTimeout(() => {
            onRest();
        }, 4000);
        return () => clearTimeout(timer);
    }, [onRest, isCompleted, preferences]);

    const title = isCompleted ? "Detailed focus complete" : "Session ended";
    const defaultBody = isCompleted ? "Nice work." : "It's okay to change direction.";
    const bodyText = message || defaultBody;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[110] bg-warm-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
            onClick={onRest} // Tap anywhere to dismiss
        >
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 ${isCompleted ? 'bg-sage/20 text-sage' : 'bg-warm-gray/50 text-muted-foreground'}`}
            >
                <Check size={32} strokeWidth={3} />
            </motion.div>

            <h2 className="text-2xl font-medium text-text-main mb-2">{title}</h2>
            <p className="text-muted-foreground font-light text-lg max-w-sm leading-relaxed">
                {bodyText}
            </p>

            <div className="mt-12 opacity-50 text-sm text-muted-foreground animate-pulse">
                Returning...
            </div>
        </motion.div>
    );
};
