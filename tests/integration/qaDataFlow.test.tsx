import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { telemetryBus } from '../../src/engine/TelemetryBus';


describe('E2E Integration: QA & Data Cleaning v2.1 Flow (Click-to-Flag Cells + Vietnamese Logic Flowchart)', () => {
  it('completes full flow: Briefing -> RulebookPopover -> Click-to-Flag Cells -> Flowchart (no actor badges) -> Block Launch -> Debrief -> Blind Matching', () => {
    render(<App />);

    // 1. Select QA & Data Cleaning Mission
    fireEvent.click(screen.getByRole('button', { name: /VÀO TRẠM SĂN LỖI QA & DỮ LIỆU/i }));
    expect(screen.getByText(/Săn Lỗi Bảng Dữ Liệu 15 Đơn Hàng/i)).toBeInTheDocument();

    // 2. Enter Workbench — verify fixed left column & decorative stats box are removed
    fireEvent.click(screen.getByRole('button', { name: /VÀO BÀN LÀM VIỆC NGAY/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    expect(screen.queryByText(/Quy Chuẩn Dữ Liệu 4 Dòng/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Thống Kê Thẻ Lỗi Đã Gắn/i)).not.toBeInTheDocument();

    // Secondary rules accessible via RulebookPopover
    fireEvent.click(screen.getByRole('button', { name: /Sổ tay nghiệp vụ/i }));
    expect(screen.getByText(/Quy chuẩn kiểm tra dữ liệu & luồng/i)).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.getByTestId('order-cell-ORD-02-orderDate')).toBeInTheDocument();
    expect(screen.getByTestId('order-row-ORD-15')).toBeInTheDocument();

    // 3. Click-to-Flag directly on individual cells
    fireEvent.click(screen.getByTestId('order-cell-ORD-02-orderDate'));
    fireEvent.click(screen.getByRole('button', { name: 'LỖI NGÀY' }));

    fireEvent.click(screen.getByTestId('order-cell-ORD-04-unitPriceVnd'));
    fireEvent.click(screen.getByRole('button', { name: 'GIÁ / TÍNH TOÁN' }));

    fireEvent.click(screen.getByTestId('order-cell-ORD-10-customerName'));
    fireEvent.click(screen.getByRole('button', { name: 'TRÙNG ĐƠN' }));

    // Escalation banner appears after 3 flagged orders
    expect(screen.getByTestId('qa-escalation-banner')).toBeInTheDocument();

    // 4. Switch to Tab 2: Vietnamese Logic Flowchart (zero code syntax, zero actor badges)
    expect(screen.getByText('CHƯA MỞ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Sơ Đồ Luồng 7 Bước Tiếng Việt/i }));
    expect(screen.queryByText('CHƯA MỞ')).not.toBeInTheDocument();
    expect(screen.queryByText('Bộ lọc Thông tin')).not.toBeInTheDocument();
    expect(screen.queryByText('Cổng Thanh toán Ví')).not.toBeInTheDocument();

    // Flag Logic Bug #1 at Step 3
    fireEvent.click(screen.getByTestId('flow-node-NODE_3').querySelector('button')!);
    fireEvent.click(screen.getByRole('button', { name: /Thiếu chặn Tổng >= 0đ/i }));

    // Flag Logic Bug #2 at Step 5
    fireEvent.click(screen.getByTestId('flow-node-NODE_5').querySelector('button')!);
    fireEvent.click(
      screen.getByRole('button', { name: /Trừ tiền TRƯỚC khi kiểm tra tồn kho/i })
    );

    // 5. Choose CHẶN MỞ BÁN & write bug summary
    fireEvent.click(screen.getByRole('button', { name: /CHẶN MỞ BÁN/i }));
    fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi nghiêm trọng nhất/i), {
      target: {
        value:
          'Chặn mở bán do lỗi ngày 30/02, giá âm, trùng đơn và Bước 5 trừ ví trước khi kiểm tra tồn kho.',
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /GỬI BÁO CÁO QA/i }));

    // 6. Verify Debrief shows Real-World Consequence, 2/2 Logic Bugs, BLOCK correct & 8h reflection
    expect(screen.getByTestId('consequence-dispatch-card')).toHaveTextContent(
      /Đã chặn mở bán trước mốc 20:00/i
    );
    expect(screen.getByText(/Đúng vị trí 2 \/ 2 bước có lỗi/i)).toBeInTheDocument();
    expect(screen.getByText(/CHẶN RELEASE — ĐÚNG/i)).toBeInTheDocument();
    expect(screen.getByText(/Bản báo cáo lỗi bạn đã gửi Đội Kỹ Thuật/i)).toBeInTheDocument();

    telemetryBus.clear();
    fireEvent.click(screen.getAllByRole('button', {name:'Thích'})[0]);
    expect(screen.getByTestId('labor-reflection-feedback')).toHaveTextContent(
      /Đã ghi nhận 1\/3/i
    );
    expect(
      telemetryBus
        .getEventsByType('interest_reflected')
        .some(
          e =>
            e.payload.mission_id === 'IND_QA_DATA' &&
            e.payload.feeling === 'EXCITED'
        )
    ).toBe(true);

    // 7. Proceed to Blind Matching & verify Holland code
    fireEvent.click(
      screen.getByRole('button', { name: /XEM HỒ SƠ TRẢI NGHIỆM & GHÉP NỐI TRƯỜNG ẨN DANH/i })
    );
    expect(screen.getByText(/Chưa đủ dữ liệu để xếp mã Holland/i)).toBeInTheDocument();
    expect(screen.getByText(/CHẾ ĐỘ ẨN DANH/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', {name:/CHỌN CHƯƠNG TRÌNH NÀY/})[0]);
    fireEvent.click(screen.getByRole('button', { name: /MỞ KHÓA DANH TÍNH/i }));
    fireEvent.click(screen.getByRole('button', { name: /TIẾN VÀO BÁO CÁO/i }));
    expect(screen.getByText(/LucidTask — Báo cáo kết quả trải nghiệm nghề nghiệp/)).toBeInTheDocument();
    expect(screen.queryByText(/Telemetry Bus|v2\.0|Xe tải lạnh 20ft/)).toBeNull();
  });

  it('keeps CHƯA MỞ badge and footer Tab 2 warning visible after AI Co-pilot until Tab 2 is opened, and closes advice when clicking Xóa thẻ', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /VÀO TRẠM SĂN LỖI QA & DỮ LIỆU/i }));
    fireEvent.click(screen.getByRole('button', { name: /VÀO BÀN LÀM VIỆC NGAY/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));

    expect(screen.getByText('CHƯA MỞ')).toBeInTheDocument();
    expect(screen.getByText(/Lưu ý: Bạn chưa mở Tab 2/i)).toBeInTheDocument();

    // Trigger AI Co-pilot without opening Tab 2 (advice only)
    fireEvent.click(screen.getByRole('button', { name: /AI Co-pilot/i }));
    expect(screen.getByTestId('ai-autoqa-banner')).toBeInTheDocument();
    expect(screen.getByText('CHƯA MỞ')).toBeInTheDocument();
    expect(screen.getByText(/Lưu ý: Bạn chưa mở Tab 2/i)).toBeInTheDocument();

    // Clicking "Xóa thẻ" clears flags and collapses hints without losing their count
    fireEvent.click(screen.getByRole('button', { name: /Xóa thẻ/i }));
    expect(screen.queryByTestId('ai-autoqa-banner')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Bảng 15 Đơn Hàng \(0 lỗi\)/i })).toBeInTheDocument();

    // Switching to Tab 2 clears both cues
    fireEvent.click(screen.getByRole('tab', { name: /Sơ Đồ Luồng 7 Bước Tiếng Việt/i }));
    expect(screen.queryByText('CHƯA MỞ')).not.toBeInTheDocument();
    expect(screen.queryByText(/Lưu ý: Bạn chưa mở Tab 2/i)).not.toBeInTheDocument();

    // Submitting after reset retains the view event
    fireEvent.click(screen.getByRole('button', { name: /CHẶN MỞ BÁN/i }));
    fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi nghiêm trọng nhất/i), {
      target: { value: 'Chặn mở bán để kiểm tra kỹ lại toàn bộ dữ liệu và quy trình ví.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /GỬI BÁO CÁO QA/i }));
    expect(screen.getByText(/Đã sử dụng 1\/3 gợi ý/i)).toBeInTheDocument();
  });
});
