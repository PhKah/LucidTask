import React from 'react';
import { Home } from 'lucide-react';

interface AppShellProps {
  industryName?: string;
  onResetSession?: () => void;
  wideLayout?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  industryName,
  onResetSession,
  wideLayout = false,
  children,
}) => {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-sans">
      {/* Editorial Hard-News Header Bar (Decision-Only: Zero decorative badges) */}
      <header
        role="banner"
        className="bg-night-navy text-white px-2 min-[360px]:px-4 sm:px-6 py-2.5 border-b border-black flex items-center justify-between no-print sticky top-0 z-30"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-3.5 h-3.5 bg-accent flex-shrink-0" />
          <button
            title={onResetSession ? 'Về trang chủ' : undefined}
            onClick={onResetSession}
            className="font-black text-base sm:text-lg tracking-wider uppercase font-sans text-left hover:opacity-90 flex items-center gap-2 flex-shrink-0"
          >
            <span>LUCIDTASK</span>
            <span className="text-accent text-xs font-normal">v2.1</span>
          </button>
          {industryName && (
            <>
              <span className="text-gray-500 hidden sm:inline">|</span>
              <span className="text-xs uppercase tracking-wide text-gray-200 font-bold hidden sm:inline truncate">
                {industryName}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs flex-shrink-0">
          {onResetSession && (
            <button
              onClick={onResetSession}
              className="inline-flex items-center gap-1.5 text-gray-200 hover:text-white transition-colors px-2.5 py-1 border border-gray-700 hover:border-white"
              title="Quay về màn hình chọn nhiệm vụ"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="font-bold">Về trang chủ</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main
        className={`flex-1 w-full mx-auto px-3 sm:px-5 ${
          wideLayout ? 'max-w-[1440px] py-3 sm:py-4' : 'max-w-5xl py-6 sm:py-8'
        }`}
      >
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-hairline py-3 px-6 text-center text-xs text-muted-gray no-print">
        LucidTask — Nền tảng Hướng nghiệp Thực chứng © 2026.
      </footer>
    </div>
  );
};

export default AppShell;
