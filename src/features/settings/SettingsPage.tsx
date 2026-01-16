import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { GentleButton } from '../../components/ui/GentleButton';
import { SoftCard } from '../../components/ui/SoftCard';
import { ArrowLeft, Moon, Sun, Monitor, Activity, Heart, Clock, Layout } from 'lucide-react';
import type { UserPreferences } from '../../store/types';

interface Props {
    onBack: () => void;
}

export const SettingsPage = ({ onBack }: Props) => {
    const { preferences, updatePreferences } = useStore();

    // Helper to update specific section
    const updateSection = <K extends keyof UserPreferences>(section: K, updates: Partial<UserPreferences[K]>) => {
        updatePreferences({
            [section]: {
                ...(preferences[section] as object),
                ...updates
            }
        } as unknown as Partial<UserPreferences>);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full max-w-2xl mx-auto pb-20 pt-8"
        >
            {/* Header */}
            <header className="mb-8 flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="p-2 -ml-2 text-muted-foreground hover:text-text-main transition-colors rounded-full hover:bg-warm-gray/30"
                >
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-3xl font-semibold text-text-main tracking-tight">Calibration</h1>
            </header>

            <div className="space-y-8">

                {/* Focus Settings */}
                <section>
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                        <Clock size={14} /> Focus Engine
                    </h3>
                    <SoftCard className="p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <label className="text-text-main font-medium">Focus Duration</label>
                            <select
                                value={preferences.focus.duration}
                                onChange={(e) => updateSection('focus', { duration: Number(e.target.value) })}
                                className="bg-warm-gray/30 border-none rounded-lg py-1.5 px-3 text-sm text-text-main focus:ring-1 focus:ring-sage"
                            >
                                <option value={15}>15m (Short)</option>
                                <option value={20}>20m (Balanced)</option>
                                <option value={25}>25m (Pomodoro)</option>
                                <option value={45}>45m (Deep)</option>
                                <option value={60}>60m (Extended)</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-text-main">Allow finishing early</span>
                            <Toggle
                                checked={preferences.focus.allowFinishEarly}
                                onChange={(c) => updateSection('focus', { allowFinishEarly: c })}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-text-main">Visual Progress Ring</span>
                            <Toggle
                                checked={preferences.focus.showProgressRing}
                                onChange={(c) => updateSection('focus', { showProgressRing: c })}
                            />
                        </div>
                    </SoftCard>
                </section>

                {/* Emotional Feedback */}
                <section>
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                        <Heart size={14} /> Emotional Layer
                    </h3>
                    <SoftCard className="p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-text-main font-medium block">Emotional Feedback</span>
                                <span className="text-xs text-muted-foreground block">Reflect gentle patterns back to you</span>
                            </div>
                            <Toggle
                                checked={preferences.emotionalFeedback.enabled}
                                onChange={(c) => updateSection('emotionalFeedback', { enabled: c })}
                            />
                        </div>

                        {preferences.emotionalFeedback.enabled && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="space-y-5 pt-2 border-t border-warm-gray/20"
                            >
                                <div className="flex items-center justify-between">
                                    <label className="text-text-main text-sm">Feedback Tone</label>
                                    <div className="flex gap-2 text-xs">
                                        {(['minimal', 'balanced', 'reflective'] as const).map(t => (
                                            <button
                                                key={t}
                                                onClick={() => updateSection('emotionalFeedback', { tone: t })}
                                                className={`px-3 py-1 rounded-full transition-all ${preferences.emotionalFeedback.tone === t
                                                    ? 'bg-sage/10 text-sage-dark font-medium ring-1 ring-sage/20'
                                                    : 'text-muted-foreground hover:bg-warm-gray/30'
                                                    }`}
                                            >
                                                {t.charAt(0).toUpperCase() + t.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-text-main text-sm">Show on Dashboard</span>
                                    <Toggle
                                        checked={preferences.emotionalFeedback.showOnDashboard}
                                        onChange={(c) => updateSection('emotionalFeedback', { showOnDashboard: c })}
                                    />
                                </div>
                            </motion.div>
                        )}
                    </SoftCard>
                </section>

                {/* Appearance */}
                <section>
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                        <Layout size={14} /> Interface
                    </h3>
                    <SoftCard className="p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <label className="text-text-main">Theme</label>
                            <div className="flex gap-1 bg-warm-gray/20 p-1 rounded-lg">
                                <button
                                    onClick={() => updateSection('appearance', { theme: 'light' })}
                                    className={`p-1.5 rounded-md transition-all ${preferences.appearance.theme === 'light' ? 'bg-white shadow-sm text-sage-dark' : 'text-muted-foreground hover:text-text-main'}`}
                                >
                                    <Sun size={16} />
                                </button>
                                <button
                                    onClick={() => updateSection('appearance', { theme: 'auto' })}
                                    className={`p-1.5 rounded-md transition-all ${preferences.appearance.theme === 'auto' ? 'bg-white shadow-sm text-sage-dark' : 'text-muted-foreground hover:text-text-main'}`}
                                >
                                    <Monitor size={16} />
                                </button>
                                <button
                                    onClick={() => updateSection('appearance', { theme: 'dark' })}
                                    className={`p-1.5 rounded-md transition-all ${preferences.appearance.theme === 'dark' ? 'bg-white shadow-sm text-sage-dark' : 'text-muted-foreground hover:text-text-main'}`}
                                >
                                    <Moon size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="text-text-main">Density</label>
                            <div className="flex gap-2 text-xs">
                                <button
                                    onClick={() => updateSection('appearance', { density: 'comfortable' })}
                                    className={`px-3 py-1 rounded-full transition-all ${preferences.appearance.density === 'comfortable' ? 'bg-sage/10 text-sage-dark font-medium' : 'text-muted-foreground'}`}
                                >
                                    Comfortable
                                </button>
                                <button
                                    onClick={() => updateSection('appearance', { density: 'compact' })}
                                    className={`px-3 py-1 rounded-full transition-all ${preferences.appearance.density === 'compact' ? 'bg-sage/10 text-sage-dark font-medium' : 'text-muted-foreground'}`}
                                >
                                    Compact
                                </button>
                            </div>
                        </div>
                    </SoftCard>
                </section>

                {/* Privacy / Data */}
                <section>
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                        <Activity size={14} /> Data & Privacy
                    </h3>
                    <SoftCard className="p-6 space-y-4">
                        <p className="text-sm text-muted-foreground">
                            All data is stored locally on this device. Relax, we don't track you.
                        </p>
                        <div className="flex gap-4 pt-2">
                            <GentleButton disabled variant="secondary" className="text-xs opacity-50 cursor-not-allowed">
                                Export Data (Coming Soon)
                            </GentleButton>
                        </div>
                    </SoftCard>
                </section>

            </div>
        </motion.div>
    );
};

// Simple Toggle Component
const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
    <button
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sage/50 ${checked ? 'bg-sage' : 'bg-warm-gray'}`}
    >
        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform shadow-sm ${checked ? 'left-6' : 'left-1'}`} />
    </button>
);
