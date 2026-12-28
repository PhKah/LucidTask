import { ReactNode, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface GuideProps {
  label: string;
  steps: string[][];
  index: number;
  setIndex: (step: number) => void;
  first: boolean;
  onClose: () => void;
  example?: ReactNode;
  dock?: 'top' | 'bottom';
}

export function MissionGuide({ label, steps, index, setIndex, first, onClose, example, dock }: GuideProps) {
  const [id, title, text] = steps[index];
  const modal = useRef<HTMLDialogElement>(null);
  const highlight = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = modal.current!;
    const originalY = window.scrollY;
    const previous = document.activeElement;
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close?.();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      if (window.scrollY !== originalY) window.scrollTo(0, originalY);
    };
  }, []);

  useLayoutEffect(() => {
    const target = document.querySelector<HTMLElement>(`[data-guide="${id}"]`) ??
      document.querySelector<HTMLElement>('[data-guide="slot"]');
    const card = panel.current!;
    if (!target) return;
    const position = () => {
      // Large boards need a visible slice beside the card, even on narrow screens.
      if (dock) {
        const height = window.innerHeight;
        const above = dock === 'top';
        card.style.maxHeight = Math.floor(height * 0.56) + 'px';
        const end = document.querySelector<HTMLElement>('[data-guide-end="' + id + '"]') ?? target;
        const startRect = target.getBoundingClientRect();
        const endRect = end.getBoundingClientRect();
        const delta = above ? endRect.bottom - height + 18 : startRect.top - 76;
        if (delta && document.documentElement.scrollHeight > height) window.scrollBy?.({ top: delta, behavior: 'instant' });
        const a = target.getBoundingClientRect();
        const b = end.getBoundingClientRect();
        const top = Math.max(above ? card.offsetHeight + 22 : 54, Math.min(a.top, b.top) - 5);
        const bottom = Math.min(above ? height - 5 : height - card.offsetHeight - 22, Math.max(a.bottom, b.bottom) + 5);
        const left = Math.min(a.left, b.left) - 5;
        const right = Math.max(a.right, b.right) + 5;
        const center = (left + right - card.offsetWidth) / 2;
        card.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - card.offsetWidth - 8, center)) + 'px';
        card.style.top = (above ? top - card.offsetHeight - 12 : bottom + 12) + 'px';
        Object.assign(highlight.current!.style, {
          top: top + 'px', left: left + 'px', width: (right - left) + 'px',
          height: Math.max(0, bottom - top) + 'px',
        });
        return;
      }
      target.scrollIntoView?.({ block: 'center', behavior: 'instant' });
      const r = target.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const top = Math.max(4, r.top - 4);
      const bottom = Math.min(height - 4, r.bottom + 4);
      Object.assign(highlight.current!.style, {
        top: top + 'px', left: (r.left - 4) + 'px', width: (r.width + 8) + 'px',
        height: (bottom - top) + 'px',
      });
      const below = height - bottom >= top;
      const space = below ? height - bottom : top;
      card.style.maxHeight = Math.max(64, space - 20) + 'px';
      card.style.top = (below ? bottom + 10 : Math.max(6, top - card.offsetHeight - 10)) + 'px';
      card.style.left = Math.max(8, Math.min(width - card.offsetWidth - 8, r.left)) + 'px';
    };
    position();
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position);
    observer?.observe(target);
    observer?.observe(card);
    window.addEventListener('resize', position);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', position);
    };
  }, [id, index, dock]);

  return createPortal(
    <dialog ref={modal} aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } }}
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent">
      <div ref={highlight} className="absolute border-4 border-accent shadow-[0_0_0_200vmax_rgba(16,14,47,0.72)]" />
      <div ref={panel} tabIndex={-1} className="absolute w-[min(380px,calc(100%-16px))] overflow-y-auto border-2 border-black bg-white p-3 text-sm outline-none">
        <div aria-live="polite">
          <div className="text-xs font-semibold text-muted-gray">Bước {index + 1}/{steps.length} · {first ? 'Chưa tính giờ' : 'Đồng hồ vẫn chạy'}</div>
          <h2 className="mt-1 font-black">{title}</h2>
          <p className="my-2">{text}</p>
          {example}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold">
          <button className="p-2" onClick={onClose}>Bỏ qua</button>
          <button className="p-2 disabled:opacity-50" disabled={!index} onClick={() => setIndex(index - 1)}>Quay lại</button>
          <button className="bg-black p-2.5 text-white" onClick={() => index === steps.length - 1 ? onClose() : setIndex(index + 1)}>
            {index === steps.length - 1 ? 'Hoàn tất' : 'Tiếp tục'}
          </button>
        </div>
      </div>
    </dialog>, document.body
  );
}
