import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const key = 'lucidtask.logistics.guide.v1';
let seenThisSession = false;

export function needsGuide() {
  if (seenThisSession) return false;
  try { return localStorage.getItem(key) !== 'seen'; }
  catch { return true; }
}

export function rememberGuide() {
  seenThisSession = true;
  try { localStorage.setItem(key, 'seen'); }
  catch { /* Use the in-memory flag when storage is blocked. */ }
}

const steps = [
  ['lot', 'Kiểm tra lô hàng', 'Chọn thẻ lô hàng. Xem khối lượng còn lại và nhiệt độ bảo quản.'],
  ['book', 'Sổ tay nghiệp vụ', 'Mở sổ tay để xem thời hạn giao, điều kiện bảo quản và mức thiệt hại của từng lô.'],
  ['amount', 'Chọn khối lượng', 'Chọn số tấn cho mỗi lần xếp. “Hết” xếp toàn bộ phần còn lại của lô đã chọn.'],
  ['slot', 'Phân bổ hàng', 'Chạm vào xe, kho hoặc bãi chờ để xếp hàng. Bạn cũng có thể kéo thả thẻ lô. Hãy kiểm tra tải trọng và cảnh báo.'],
  ['adjust', 'Điều chỉnh phương án', 'Sau khi xếp, dùng nút − cạnh mã lô để bớt 1t hoặc × để dỡ hết lô khỏi vị trí đó.'],
  ['submit', 'Chốt lệnh', 'Xếp đủ từng lô và nhập giải trình ít nhất 10 ký tự. Dự toán không bắt buộc. Kiểm tra cảnh báo trước khi chốt lệnh.'],
];

export function LogisticsGuide({ first, onClose }: { first: boolean; onClose: () => void }) {
  const [index, setIndex] = useState(0);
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
  }, [id]);

  return createPortal(
    <dialog ref={modal} aria-label="Hướng dẫn điều phối" onCancel={e => { e.preventDefault(); onClose(); }}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } }}
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent">
      <div ref={highlight} className="absolute border-4 border-accent shadow-[0_0_0_200vmax_rgba(16,14,47,0.72)]" />
      <div ref={panel} tabIndex={-1} className="absolute w-[min(380px,calc(100%-16px))] overflow-y-auto border-2 border-black bg-white p-3 text-sm outline-none">
        <div aria-live="polite">
          <div className="text-xs font-semibold text-muted-gray">Bước {index + 1}/{steps.length} · {first ? 'Chưa tính giờ' : 'Đồng hồ vẫn chạy'}</div>
          <h2 className="mt-1 font-black">{title}</h2>
          <p className="my-2">{text}</p>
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
