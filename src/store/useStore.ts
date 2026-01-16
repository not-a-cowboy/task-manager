import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState } from './types';

// Helper to generate simple IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            currentEmotion: null,
            tasks: [],
            focusSessions: [],
            moodHistory: [],
            preferences: {
                theme: 'light',
                motion: true,
                tone: 'gentle',
                emotionalFeedback: {
                    enabled: true,
                    tone: 'balanced',
                    showOnDashboard: true,
                    showAfterFocus: true
                },
                focus: {
                    duration: 25,
                    allowFinishEarly: true,
                    autoStart: false,
                    showProgressRing: true
                },
                tasks: {
                    defaultEnergy: 'moderate',
                    allowSubtasks: false
                },
                appearance: {
                    theme: 'light',
                    density: 'comfortable',
                    motion: 'full'
                }
            },

            // Initial Focus State
            focusState: 'idle',
            activeFocusTaskId: null,
            focusTimer: null,

            setEmotion: (emotion) => set({ currentEmotion: emotion }),

            logMood: (mood) => set((state) => ({
                currentEmotion: mood,
                moodHistory: [
                    { id: generateId(), mood, timestamp: Date.now() },
                    ...state.moodHistory
                ]
            })),

            addTask: (task) => set((state) => ({
                tasks: [task, ...state.tasks]
            })),

            toggleTask: (taskId) => {
                const state = get();
                const task = state.tasks.find(t => t.id === taskId);
                if (!task) return;

                // If in strict focus mode on this task, maybe block toggling?
                // For now, allow simple toggling but if it matches active focus task, might need handling
                const newStatus = task.status === 'completed' ? 'pending' : 'completed';
                state.updateTaskStatus(taskId, newStatus);
            },

            updateTaskStatus: (taskId, status) => set((state) => ({
                tasks: state.tasks.map((t) =>
                    t.id === taskId
                        ? {
                            ...t,
                            status,
                            completedAt: status === 'completed' ? Date.now() : undefined
                        }
                        : t
                ),
            })),

            deleteTask: (taskId) => set((state) => ({
                tasks: state.tasks.filter((t) => t.id !== taskId),
            })),

            // --- Focus Mode State Machine Actions ---

            enterFocusMode: (taskId) => {
                const state = get();
                // Rule: No multitasking. Check if already busy?
                if (state.focusState !== 'idle' && state.focusState !== 'completed' && state.focusState !== 'abandoned') {
                    // console.warn("Cannot enter focus mode while busy");
                    return;
                }

                set({
                    focusState: 'preparing',
                    activeFocusTaskId: taskId,
                    focusTimer: null
                });
            },

            startFocusTimer: (duration) => {
                const state = get();
                const taskId = state.activeFocusTaskId;
                if (state.focusState !== 'preparing' || !taskId) return;

                // Update task status to focused
                set(s => ({
                    tasks: s.tasks.map(t => t.id === taskId ? { ...t, status: 'in_progress' } : t),
                    focusState: 'active',
                    focusTimer: {
                        duration,
                        remaining: duration,
                        isRunning: true,
                        // Timestamp Logic
                        startTimestamp: Date.now(),
                        accumulatedPausedTime: 0
                    },
                    // Create session record
                    focusSessions: [
                        {
                            id: generateId(),
                            taskId,
                            startedAt: Date.now(),
                            wasCompleted: false
                        },
                        ...s.focusSessions
                    ]
                }));
            },

            pauseFocusTimer: () => {
                const state = get();
                if (state.focusState !== 'active' || !state.focusTimer) return;

                set({
                    focusState: 'paused',
                    focusTimer: {
                        ...state.focusTimer,
                        isRunning: false,
                        pausedAtTimestamp: Date.now()
                    }
                });
            },

            resumeFocusTimer: () => {
                const state = get();
                if (state.focusState !== 'paused' || !state.focusTimer) return;

                // Calculate how long we were paused
                const pausedAt = state.focusTimer.pausedAtTimestamp || Date.now();
                const pausedDuration = Date.now() - pausedAt; // ms

                set({
                    focusState: 'active',
                    focusTimer: {
                        ...state.focusTimer,
                        isRunning: true,
                        pausedAtTimestamp: undefined,
                        accumulatedPausedTime: state.focusTimer.accumulatedPausedTime + pausedDuration
                    }
                });
            },

            tickTimer: () => {
                const state = get();
                // We tick even if paused? No, only active.
                if (state.focusState !== 'active' || !state.focusTimer) return;

                // Source of truth: Time = (Now - Start - PausedTotal)
                const now = Date.now();
                const elapsedTotal = now - state.focusTimer.startTimestamp;
                const elapsedActive = elapsedTotal - state.focusTimer.accumulatedPausedTime;

                const remainingSeconds = Math.max(0, Math.ceil((state.focusTimer.duration * 1000 - elapsedActive) / 1000));

                set({
                    focusTimer: {
                        ...state.focusTimer,
                        remaining: remainingSeconds
                    }
                });

                if (remainingSeconds <= 0) {
                    get().completeFocusSession();
                }
            },

            completeFocusSession: () => {
                const state = get();
                const taskId = state.activeFocusTaskId;
                // Allowed from active or paused
                if ((state.focusState !== 'active' && state.focusState !== 'paused') || !taskId) return;

                // Update Session
                const [activeSession, ...others] = state.focusSessions;
                const updatedSession = activeSession ? { ...activeSession, endedAt: Date.now(), wasCompleted: true } : null;

                set(s => ({
                    focusState: 'completed',
                    focusTimer: null,
                    tasks: s.tasks.map(t => t.id === taskId ? { ...t, status: 'completed', completedAt: Date.now() } : t),
                    focusSessions: updatedSession ? [updatedSession, ...others] : s.focusSessions
                }));
            },

            abandonFocusSession: () => {
                const state = get();
                // Allowed from active, paused, preparing
                const taskId = state.activeFocusTaskId;

                if (!taskId) {
                    set({ focusState: 'idle' });
                    return;
                }

                // Update Session (if exists)
                const [activeSession, ...others] = state.focusSessions;
                // Only close session if it was started
                const updatedSession = (activeSession && !activeSession.endedAt) ? { ...activeSession, endedAt: Date.now(), wasCompleted: false } : activeSession;

                set(s => ({
                    focusState: 'abandoned',
                    focusTimer: null,
                    tasks: s.tasks.map(t => t.id === taskId ? { ...t, status: 'in_progress' } : t), // Revert to in_progress
                    focusSessions: updatedSession ? [updatedSession, ...others] : s.focusSessions
                }));
            },

            exitFocusMode: () => {
                // Completed/Abandoned -> Idle
                set({
                    focusState: 'idle',
                    activeFocusTaskId: null,
                    focusTimer: null
                });
            },

            recoverFocusSession: () => {
                const state = get();
                // Only care if we are in 'active' state
                if (state.focusState !== 'active' || !state.focusTimer) return;

                // Calculate where we should be
                const now = Date.now();
                const { startTimestamp, accumulatedPausedTime, duration } = state.focusTimer;

                // Effective elapsed time logic
                const elapsedTotal = now - startTimestamp;
                const elapsedActive = elapsedTotal - accumulatedPausedTime;

                const remainingSeconds = Math.ceil((duration * 1000 - elapsedActive) / 1000);

                if (remainingSeconds <= 0) {
                    // It expired while we were gone
                    // console.log("Recovering: Session expired during downtime. Auto-completing.");
                    state.completeFocusSession();
                } else {
                    // still valid, just resume. 
                    // The tickTimer or UI will pick up the current 'remaining' on next tick.
                    // We might want to update 'remaining' immediately here just in case.
                    set({
                        focusTimer: {
                            ...state.focusTimer,
                            remaining: remainingSeconds
                        }
                    });
                }
            },

            updatePreferences: (prefs) => set((state) => ({
                preferences: { ...state.preferences, ...prefs },
            })),
        }),
        {
            name: 'calm-companion-storage',
            version: 1,
            migrate: (persistedState: any, version) => {
                if (version === 0) {
                    // Migration from no version (old state) to version 1
                    // reset preferences to include new defaults while keeping old values if possible
                    return {
                        ...persistedState,
                        preferences: {
                            theme: persistedState.preferences?.theme || 'light',
                            motion: persistedState.preferences?.motion ?? true,
                            tone: persistedState.preferences?.tone || 'gentle',
                            // Add new defaults
                            emotionalFeedback: {
                                enabled: true,
                                tone: 'balanced',
                                showOnDashboard: true,
                                showAfterFocus: true
                            },
                            focus: {
                                duration: 25,
                                allowFinishEarly: true,
                                autoStart: false,
                                showProgressRing: true
                            },
                            tasks: {
                                defaultEnergy: 'moderate',
                                allowSubtasks: false
                            },
                            appearance: {
                                theme: persistedState.preferences?.theme || 'light',
                                density: 'comfortable',
                                motion: 'full'
                            }
                        }
                    };
                }
                return persistedState;
            },
        }
    )
);
