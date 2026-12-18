import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar.tsx";

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-surface-default lg:grid lg:h-dvh lg:grid-cols-[240px_minmax(0,1fr)] lg:overflow-hidden">

            <Sidebar />

            <main className="min-w-0 p-4 md:p-8 lg:overflow-y-auto">
                {children}
            </main>

        </div>
    );
}