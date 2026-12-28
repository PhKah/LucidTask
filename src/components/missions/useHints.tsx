import { useRef, useState, useLayoutEffect } from 'react';
import { Bot } from 'lucide-react';
import { telemetryBus } from '../../engine/TelemetryBus';
import type { MissionId } from '../../types/mission';

const levels = ['Định hướng', 'Phân tích', 'Hướng dẫn cụ thể'];
const hints: Record<MissionId, string[]> = {
  IND_LOG_COLDCHAIN: [
    'Hãy so sánh tổng khối lượng hàng hóa với tổng sức chứa của các xe chiều nay. Bạn cần xử lý lượng hàng còn lại như thế nào?',
    'Hãy phân biệt hàng có thể giao trễ mà vẫn bảo quản được với hàng sẽ hỏng nếu phải chờ quá lâu.',
    'Sau khi dành chỗ bảo quản cho thủy sản đông sâu, hãy tính lượng hàng không thể chở chiều nay. Với 2 tấn cần cân nhắc, thử so sánh tiền phạt khi lưu kho 2 tấn cá hồi với thiệt hại khi để 2 tấn trái cây ngoài bãi.',
  ],
  IND_QA_DATA: [
    'Hãy kiểm tra cả dữ liệu đơn hàng và quy trình thanh toán trước khi đưa ra quyết định mở bán.',
    'Kiểm tra ngày tháng, thông tin liên hệ, đơn giá và thành tiền. Đối chiếu từng bước thanh toán với quy tắc nghiệp vụ.',
    'Thử tìm ngày không tồn tại, số điện thoại thiếu chữ số, đơn giá âm hoặc thành tiền khác số lượng nhân đơn giá. Sau đó, kiểm tra điều kiện để xác nhận giao dịch thành công.',
  ],
};

export function useHints(mission: MissionId) {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const newest = useRef<HTMLLIElement>(null);
  const items = hints[mission];
  const full = count === items.length;

  useLayoutEffect(() => {
    if (open) newest.current?.scrollIntoView?.({ block: 'nearest' });
  }, [count, open]);

  function reveal() {
    if (count && !open) {
      setOpen(true);
      return;
    }
    if (full) return;
    setOpen(true);
    setCount(count + 1);
    telemetryBus.publish('ai_advice_viewed', { mission_id: mission });
  }

  const reopen = count > 0 && !open;
  const label = `AI Co-pilot · ${count}/3 · ${reopen ? 'Mở lại' : full ? 'Đã dùng hết' : 'Nhận gợi ý mới'}`;
  const button = (
    <button type="button" ref={trigger} onClick={reveal} aria-expanded={open}
      aria-label={label} title={label} aria-disabled={full && open} aria-controls={open ? 'mission-hints' : undefined}
      className="inline-flex w-[9.25rem] max-w-full shrink-0 items-center justify-center gap-1 bg-white hover:bg-soft-gray text-black text-xs font-black tabular-nums px-1 py-2 border-2 border-black">
      <Bot className="w-4 h-4 text-accent" />
      {reopen ? 'AI' : 'AI Co-pilot'} {count}/3{reopen ? ' · Mở lại' : ''}
    </button>
  );
  const panel = open && (
    <section id="mission-hints" aria-label="Gợi ý có sẵn" data-testid={mission === 'IND_QA_DATA' ? 'ai-autoqa-banner' : 'ai-copilot-banner'}
      className="bg-white border-2 border-accent p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span>{full ? 'Đã sử dụng 3/3 gợi ý' : 'Gợi ý có sẵn · Bấm AI Co-pilot để xem tiếp'}</span>
        <button type="button" className="bg-black text-white px-3 py-2" onClick={() => {
          setOpen(false);
          trigger.current?.focus();
        }}>Đóng gợi ý</button>
      </div>
      <ol aria-live="polite" className="mt-2 space-y-2 max-h-[30vh] overflow-y-auto" tabIndex={0}>
        {items.slice(0, count).map((text, i) => (
          <li key={i} ref={i === count - 1 ? newest : undefined} className="border-l-4 border-accent pl-2">
            <strong>{i + 1}. {levels[i]} · </strong>{text}
          </li>
        ))}
      </ol>
    </section>
  );
  return { count, button, panel, reveal, collapse: () => setOpen(false) };
}
