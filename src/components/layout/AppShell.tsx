import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  title: string;
  children: ReactNode;
  headerRight?: ReactNode;
  noPadding?: boolean;
}

export function AppShell({ title, children, headerRight, noPadding }: AppShellProps) {
  return (
    <div className="min-h-svh bg-slate-900 flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-white">{title}</h1>
        {headerRight}
      </header>
      <main className={`flex-1 ${noPadding ? '' : 'px-4 py-4'} pb-24`}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
