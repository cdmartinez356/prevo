import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar.tsx";

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    return (
        <div className="layout-prevo min-h-screen bg-surface-default pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] xl:grid xl:h-dvh xl:grid-cols-[240px_minmax(0,1fr)] xl:overflow-hidden">

            <Sidebar />

            <main className="min-w-0 px-4 pt-6 pb-4 md:p-8 xl:overflow-y-auto">
                {children}
            </main>

        </div>
    );
}
