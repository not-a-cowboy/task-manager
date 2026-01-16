export type Emotion = 'calm' | 'low_energy' | 'focused' | 'overwhelmed';
export type EnergyLevel = 'light' | 'moderate' | 'heavy';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type FocusState = 'idle' | 'preparing' | 'active' | 'paused' | 'completed' | 'abandoned';

export interface FocusTimer {
    duration: number; // Total duration in seconds
    remaining: number; // Remaining seconds (derived/cached)
    isRunning: boolean;
    startTimestamp: number; // Epoch time when timer started
    accumulatedPausedTime: number; // Total seconds spent paused
    pausedAtTimestamp?: number; // Epoch time when last paused
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    energyLevel: EnergyLevel;
    status: TaskStatus;
    createdAt: number;
    completedAt?: number;
}

export interface FocusSession {
    id: string;
    taskId: string;
    startedAt: number;
    endedAt?: number;
    wasCompleted: boolean;
}

export interface MoodCheckIn {
    id: string;
    mood: Emotion;
    timestamp: number;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'auto'; // Legacy mapping, can be moved to appearance
    motion: boolean; // Legacy mapping
    tone: 'gentle' | 'neutral'; // Legacy mapping

    // New Structured Settings
    emotionalFeedback: {
        enabled: boolean;
        tone: 'minimal' | 'balanced' | 'reflective';
        showOnDashboard: boolean;
        showAfterFocus: boolean;
    };
    focus: {
        duration: number; // minutes
        allowFinishEarly: boolean;
        autoStart: boolean;
        showProgressRing: boolean;
    };
    tasks: {
        defaultEnergy: EnergyLevel;
        allowSubtasks: boolean;
    };
    appearance: {
        theme: 'light' | 'dark' | 'auto'; // Replaces top-level theme eventually
        density: 'comfortable' | 'compact';
        motion: 'full' | 'reduced' | 'none';
    };
}

export interface AppState {
    currentEmotion: Emotion | null;
    tasks: Task[];
    focusSessions: FocusSession[];
    moodHistory: MoodCheckIn[];
    preferences: UserPreferences;

    // Focus Mode State
    focusState: FocusState;
    activeFocusTaskId: string | null;
    focusTimer: FocusTimer | null;

    // Actions
    setEmotion: (emotion: Emotion) => void;
    addTask: (task: Task) => void;
    toggleTask: (taskId: string) => void;
    updateTaskStatus: (taskId: string, status: TaskStatus) => void;
    deleteTask: (taskId: string) => void;

    // Focus Mode Actions
    enterFocusMode: (taskId: string) => void; // idle -> preparing
    startFocusTimer: (duration: number) => void; // preparing -> active
    pauseFocusTimer: () => void; // active -> paused
    resumeFocusTimer: () => void; // paused -> active
    tickTimer: () => void; // Decrement timer logic
    completeFocusSession: () => void; // active -> completed
    abandonFocusSession: () => void; // active/paused -> abandoned
    exitFocusMode: () => void; // completed/abandoned -> idle
    recoverFocusSession: () => void; // Checks state on app launch

    // Mood
    logMood: (mood: Emotion) => void;

    updatePreferences: (prefs: Partial<UserPreferences>) => void;
}
