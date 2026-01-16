import React from 'react';
import { CheckCircle2, BookOpen, Settings, LayoutGrid } from 'lucide-react';
import clsx from 'clsx';
// import { useStore } from '../../store/useStore';

export const Sidebar = () => {
    const [activeTab, setActiveTab] = React.useState('dashboard');

    const navItems = [
        { id: 'dashboard', icon: LayoutGrid, label: 'Dashboard' },
        { id: 'tasks', icon: CheckCircle2, label: 'Tasks' },
        { id: 'reflect', icon: BookOpen, label: 'Reflect' },
        { id: 'settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-warm-gray/30 border-r border-warm-gray/50 hidden md:flex flex-col p-6">
            <div className="flex items-center gap-3 mb-10 px-2">
                <div className="w-8 h-8 rounded-xl bg-sage/20 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-sage" />
                </div>
                <h1 className="font-semibold text-text-main tracking-tight">Calm Task</h1>
            </div>

            <nav className="flex-1 space-y-1">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={clsx(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium",
                            activeTab === item.id
                                ? "bg-white shadow-sm text-text-main"
                                : "text-muted hover:bg-warm-gray/50 hover:text-text-main"
                        )}
                    >
                        <item.icon size={18} strokeWidth={2} className={activeTab === item.id ? "text-sage" : "opacity-70"} />
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="mt-auto pt-6 border-t border-warm-gray/50">
                <div className="px-4 py-3 bg-white/50 rounded-xl border border-warm-gray/20">
                    <p className="text-xs text-muted-foreground font-medium mb-1">Daily Focus</p>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-sage" />
                        <span className="text-sm text-text-main">3 tasks left</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};
