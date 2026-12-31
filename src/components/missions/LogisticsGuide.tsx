import { useState } from 'react';
import { MissionGuide } from './MissionGuide';

const key = 'lucidtask.logistics.guide.v1';
export function resetGuide() {
  try { localStorage.removeItem(key); }
  catch { /* Storage may be unavailable. */ }
}

const steps = [
  ['lot', 'Kiểm tra lô hàng', 'Chọn thẻ lô hàng. Giảm tổng chi phí, bảo quản hàng và giao đúng hạn trong khả năng cho phép. Xem khối lượng còn lại và nhiệt độ bảo quản.'],
  ['book', 'Sổ tay nghiệp vụ', 'Mở sổ tay để xem thời hạn giao, điều kiện bảo quản và mức thiệt hại của từng lô.'],
  ['amount', 'Chọn khối lượng', 'Chọn số tấn cho mỗi lần xếp. “Hết” xếp toàn bộ phần còn lại của lô đã chọn.'],
  ['slot', 'Phân bổ hàng', 'Chạm vào xe, kho hoặc bãi chờ để xếp hàng. Bạn cũng có thể kéo thả thẻ lô. Hãy kiểm tra tải trọng và cảnh báo.'],
  ['adjust', 'Điều chỉnh phương án', 'Sau khi xếp, dùng nút − cạnh mã lô để bớt 1t hoặc × để dỡ hết lô khỏi vị trí đó.'],
  ['submit', 'Chốt lệnh', 'Xếp đủ, đúng tải. Gửi thủ công cần giải trình ít nhất 10 ký tự và có chữ cái. Dự toán tùy chọn. Hết giờ tự nộp và chấm phân bổ hợp lệ dù chưa viết xong.'],
];

export function LogisticsGuide({ first, onClose }: { first: boolean; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  return <MissionGuide label="Hướng dẫn điều phối" steps={steps} index={index} setIndex={setIndex}
    example={index === 4 && <div className="mb-2 border border-hairline p-2 text-xs">Ví dụ minh họa · Lô #A · 5 tấn　[−]　[×]</div>}
    first={first} onClose={onClose} />;
}
