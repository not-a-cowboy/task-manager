import React from 'react';
import { Sidebar } from './Sidebar';

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="min-h-screen bg-warm-white flex">
            <Sidebar />
            <main className="flex-1 md:ml-64 min-h-screen">
                <div className="max-w-5xl mx-auto p-4 md:p-8 lg:p-12">
                    {children}
                </div>
            </main>
        </div>
    );
};
