import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';

export interface RulebookItem {
  code?: string;
  title: string;
  detail: string;
  example?: string;
}

interface RulebookPopoverProps {
  centered?: boolean;
  buttonLabel?: string;
  title: string;
  contextSummary?: string;
  rules: RulebookItem[];
}

/**
 * Secondary Reference Popover (Tier 1 Law #2: Secondary info behind Popover/Drawer).
 * Keeps rules & context out of the primary workspace viewport until needed.
 */
export const RulebookPopover: React.FC<RulebookPopoverProps> = ({
  centered = false,
  buttonLabel = 'Sổ tay 3 quy tắc',
  title,
  contextSummary,
  rules,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(prev => !prev)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 transition-colors ${
          isOpen
            ? 'bg-accent text-black border-black'
            : 'bg-white text-black border-black hover:bg-soft-gray'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>{buttonLabel}</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={title}
          className={`fixed inset-x-3 top-20 z-50 ${centered ? 'sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2' : 'sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2'} sm:w-[440px] max-h-[75vh] overflow-y-auto bg-white text-black border-2 border-black shadow-[4px_4px_0px_0px_#000] p-4 space-y-3`}
        >
          <div className={`${centered ? 'sticky -top-4 bg-white pt-2' : ''} flex items-center justify-between gap-2 pb-2 border-b-2 border-black`}>
            <div className="flex items-center gap-2">
              <span className="w-2 h-4 bg-accent inline-block flex-shrink-0" />
              <span className="text-xs font-black uppercase tracking-wider text-black">
                {title}
              </span>
            </div>
            <button
              type="button"
              aria-label="Đóng sổ tay"
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-soft-gray border border-transparent hover:border-black"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {contextSummary && (
            <p className="text-xs text-neutral-800 bg-soft-gray border-l-4 border-accent p-2.5 leading-relaxed">
              {contextSummary}
            </p>
          )}

          <div className="space-y-2">
            {rules.map((rule, idx) => (
              <div key={idx} className="p-2.5 bg-white border border-black space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-black">
                    {idx + 1}. {rule.title}
                  </span>
                  {rule.code && (
                    <span className="bg-black text-white px-1.5 py-0.5 text-xs tabular-nums font-bold flex-shrink-0">
                      {rule.code}
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-800 whitespace-pre-line leading-relaxed">{rule.detail}</p>
                {rule.example && (
                  <div className="text-xs tabular-nums font-semibold text-neutral-800">{rule.example}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RulebookPopover;
