import type { MoodCheckIn, FocusSession, UserPreferences } from '../store/types';

/**
 * Derives a gentle, non-judgmental message for the dashboard
 * based on the user's recent history and signals.
 */
export const generateDashboardMessage = (
    moodHistory: MoodCheckIn[],
    focusSessions: FocusSession[],
    preferences: UserPreferences
): string | null => {
    // 1. Respect User Control
    if (!preferences.emotionalFeedback?.enabled || !preferences.emotionalFeedback?.showOnDashboard) {
        return null;
    }

    // 2. No data cases
    if (moodHistory.length === 0 && focusSessions.length === 0) {
        return "Welcome to your new flow.";
    }

    const lastMood = moodHistory[0]?.mood;
    const now = new Date();
    const headers = [];

    // 3. Time of Day + Mood Signals
    const hour = now.getHours();
    const isMorning = hour >= 5 && hour < 12;
    // const isAfternoon = hour >= 12 && hour < 17;
    // const isEvening = hour >= 17;

    if (isMorning && lastMood === 'calm') {
        headers.push("Mornings seem gentler for you.");
    }
    if (isMorning && lastMood === 'low_energy') {
        headers.push("Slow mornings are valid mornings.");
    }

    // 4. Focus Patterns (Recent)
    const recentSessions = focusSessions.slice(0, 5);
    const completedCount = recentSessions.filter(s => s.wasCompleted).length;

    if (recentSessions.length >= 3) {
        if (completedCount === recentSessions.length) {
            headers.push("Your consistency is building quietly.");
        } else if (completedCount === 0) {
            headers.push("Stopping early is still information.");
        }
    }

    // 5. General "Vibe" messages based on Tone
    const tone = preferences.emotionalFeedback.tone;
    if (headers.length === 0) {
        if (tone === 'reflective') {
            return "Notice the quiet moments today.";
        } else { // balanced/minimal
            return null; // Don't force a message if no strong signal
        }
    }

    // Return the specific signal if found, rotating if multiple?
    // For now, return the most relevant (latest).
    return headers[0];
};

/**
 * Generates a micro-feedback message after a focus session ends.
 */
export const generateCompletionMessage = (
    outcome: 'completed' | 'abandoned',
    preferences: UserPreferences
): string | null => {
    if (!preferences.emotionalFeedback?.enabled || !preferences.emotionalFeedback?.showAfterFocus) {
        return null;
    }

    if (outcome === 'completed') {
        const messages = [
            "You showed up. That counts.",
            "Visualizing the progress.",
            "One step clearer.",
            "Solid effort."
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    } else {
        const messages = [
            "Stopping is a valid choice.",
            "Energy fluctuates. That's okay.",
            "Rest is also productive.",
            "You can always return later."
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }
};
