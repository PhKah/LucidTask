import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import LogisticsDispatchBoard from '../../src/components/missions/LogisticsDispatchBoard';
import MissionDebrief from '../../src/components/missions/MissionDebrief';
import { evaluateLogisticsMission } from '../../src/engine/MissionEvaluators';
import { optimalAllocation, LOGISTICS_COLDCHAIN_SCENARIO } from '../../src/registry/logistics_coldchain/scenario';
import App from '../../src/App';
import { telemetryBus } from '../../src/engine/TelemetryBus';

beforeEach(() => {
  localStorage.setItem('lucidtask.logistics.guide.v1', 'seen');
});

describe('E2E Integration: Logistics v2.1 SVG Board (Click-to-Assign, Instant Limit Alert & reference plan)', () => {
  it('completes full flow: Briefing -> Rulebook Popover -> advice -> close -> Click-to-Assign 42t -> Debrief (72M) -> Blind Matching (IT-BLIND-01) -> A4 Report', () => {
    render(<App />);

    // 1. Select Logistics Mission & start from Briefing
    fireEvent.click(screen.getByRole('button', { name: /VÀO BẢNG ĐIỀU PHỐI LOGISTICS/i }));
    expect(screen.getByText(/Điều Phối Chuỗi Cung Ứng Lạnh/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /VÀO BÀN LÀM VIỆC NGAY/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));

    // 2. Verify Rulebook is secondary behind Popover (Tier 1 Law #2)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sổ tay nghiệp vụ/i }));
    expect(screen.getByRole('dialog', { name: /Sổ tay Điều phối Chuỗi Lạnh/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // 3. Open the first hint without changing the allocation.
    fireEvent.click(screen.getByRole('button', { name: /AI Co-pilot/i }));
    expect(screen.getByTestId('ai-copilot-banner')).toBeInTheDocument();
    expect(screen.getByTestId('slot-tonnage-TRUCK_20FT')).toHaveTextContent('0/15t');
    expect(screen.getByTestId('slot-tonnage-NEXT_DAY_PORT')).toHaveTextContent('0t');
    expect(screen.getByTestId('truck-slot-TRUCK_20FT')).toHaveAttribute('data-violation', 'false');

    // 4. Close advice
    fireEvent.click(screen.getByRole('button', { name: /Đóng gợi ý/i }));
    expect(screen.queryByTestId('ai-copilot-banner')).not.toBeInTheDocument();
    expect(screen.getByTestId('slot-tonnage-TRUCK_20FT')).toHaveTextContent('0/15t');

    // 5. Click-to-Assign optimal 42 tons onto flat 2D SVG Truck/Storage cards
    // LOT_C (10t) -> Kho lạnh HP (click +5t twice)
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_C'));
    fireEvent.click(screen.getByRole('button', { name: 'Hết' }));
    fireEvent.click(screen.getByTestId('truck-slot-COLD_STORAGE_HP'));
    expect(screen.getByTestId('slot-tonnage-COLD_STORAGE_HP')).toHaveTextContent('10/15t');

    fireEvent.click(screen.getByRole('button', { name: /Sổ tay nghiệp vụ/i }));
    const handbook = screen.getByRole('dialog');
    for (const amount of [200, 80, 120]) {
      expect(handbook).toHaveTextContent(`${amount} triệu đồng/tấn`);
    }
    expect(handbook).toHaveTextContent('3 triệu đồng/tấn/giờ');
    fireEvent.click(screen.getByRole('button', { name: 'Đóng sổ tay' }));
    expect(screen.getByTestId('slot-tonnage-COLD_STORAGE_HP')).toHaveTextContent('10/15t');
    expect(screen.getByTestId('cargo-lot-LOT_A')).not.toHaveTextContent('triệu');

    // LOT_A (18t): 15t on TRUCK_20FT (+5t x 3), 1t on VAN_1, 2t in COLD_STORAGE_HP
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_A'));
    fireEvent.click(screen.getByRole('button', { name: '+5t' }));
    fireEvent.click(screen.getByTestId('truck-slot-TRUCK_20FT'));
    fireEvent.click(screen.getByTestId('truck-slot-TRUCK_20FT'));
    fireEvent.click(screen.getByTestId('truck-slot-TRUCK_20FT'));
    expect(screen.getByTestId('slot-tonnage-TRUCK_20FT')).toHaveTextContent('15/15t');

    fireEvent.click(screen.getByRole('button', { name: '+1t' }));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));

    fireEvent.click(screen.getByRole('button', { name: '+2t' }));
    fireEvent.click(screen.getByTestId('truck-slot-COLD_STORAGE_HP'));

    // LOT_B (14t): 4t on VAN_1 (+2t x 2), 5t on VAN_2, 5t on VAN_3
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_B'));
    fireEvent.click(screen.getByRole('button', { name: '+2t' }));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));

    fireEvent.click(screen.getByRole('button', { name: '+5t' }));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_2'));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_3'));

    expect(screen.getByText(/Đã xếp: 42 \/ 42 tấn/i)).toBeInTheDocument();

    // 6. Enter estimate + concise plan & Submit
    fireEvent.change(screen.getByLabelText(/Thiệt hại dự kiến/i), { target: { value: '72' } });
    fireEvent.change(screen.getByLabelText(/Lý do chọn phương án đánh đổi/i), {
      target: {
        value:
          'Bác bỏ AI để lại trái cây hỏng 160tr. Cứu đủ 14t trái cây, giữ 2t bơ sữa chịu phạt 72tr.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /CHỐT LỆNH ĐIỀU PHỐI/i }));

    // 7. Debrief Verification (Real-World Consequence + 8-Hour Labor Reflection)
    expect(screen.getByTestId('consequence-dispatch-card')).toHaveTextContent(
      /Bạn đã giảm 88 triệu đồng thiệt hại và tiết kiệm tổng cộng 85 triệu đồng/i
    );
    expect(screen.getByTestId('logistics-performance')).toHaveTextContent('100 / 100');
    expect(screen.getByText(/Giao đúng hạn 40\/42 tấn/)).toHaveTextContent('95,2%');
    expect(screen.getByText(/cải thiện kết quả so với phương án tham khảo/i)).toBeInTheDocument();
    expect(screen.getAllByText(/72\.000\.000đ/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tổng chi phí 106\.500\.000đ/)).toHaveLength(2);
    expect(screen.getByText(/Khớp chuẩn!/i)).toBeInTheDocument();

    // Verify optional activity feedback emits telemetry
    expect(screen.getByTestId('labor-reflection-card')).toBeInTheDocument();
    telemetryBus.clear();
    fireEvent.click(screen.getAllByRole('button', {name:'Không thích'})[0]);
    expect(screen.getByTestId('labor-reflection-feedback')).toHaveTextContent(
      /Đã ghi nhận 1\/4/i
    );
    expect(
      telemetryBus
        .getEventsByType('interest_reflected')
        .some(
          e =>
            e.payload.mission_id === 'IND_LOG_COLDCHAIN' &&
            e.payload.feeling === 'NOT_NOW'
        )
    ).toBe(true);

    // 8. Blind Matching & IT-BLIND-01 check
    fireEvent.click(
      screen.getByRole('button', { name: /XEM HỒ SƠ TRẢI NGHIỆM & GHÉP NỐI TRƯỜNG ẨN DANH/i })
    );
    expect(screen.getByText(/Chưa đủ dữ liệu để xếp mã Holland/i)).toBeInTheDocument();
    expect(screen.getByText(/CHẾ ĐỘ ẨN DANH/i)).toBeInTheDocument();
    expect(screen.queryByText(/Đại học Giao thông Vận tải/i)).not.toBeInTheDocument();

    // 9. Reveal & Parent Report
    fireEvent.click(screen.getAllByRole('button', {name:/CHỌN CHƯƠNG TRÌNH NÀY/})[0]);
    fireEvent.click(screen.getByRole('button', { name: /MỞ KHÓA DANH TÍNH CƠ SỞ ĐÀO TẠO/i }));
    fireEvent.click(screen.getByRole('button', { name: /TIẾN VÀO BÁO CÁO ĐỒNG THUẬN GIA ĐÌNH/i }));
    expect(screen.getByText(/Bảo toàn 42/)).toBeInTheDocument();
    expect(screen.queryByText(/Telemetry Bus|v2\.0/)).toBeNull();
    expect(screen.getByText(/Báo Cáo Đồng Thuận Định Hướng Nghề Nghiệp/i)).toBeInTheDocument();
  });

  it('triggers instant red violation alert on TruckSlotCard when overloading or violating cold storage temperature, and closes advice on Xóa phân bổ', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /VÀO BẢNG ĐIỀU PHỐI LOGISTICS/i }));
    fireEvent.click(screen.getByRole('button', { name: /VÀO BÀN LÀM VIỆC NGAY/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));

    // Trigger advice then click Xóa phân bổ -> closes the banner
    fireEvent.click(screen.getByRole('button', { name: /AI Co-pilot/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xóa phân bổ/i }));
    expect(screen.queryByTestId('ai-copilot-banner')).not.toBeInTheDocument();

    for (const [lot, slot, temperature] of [
      ['LOT_A', 'NEXT_DAY_PORT', 'mát +2°C đến +4°C hoặc đông −25°C đến −10°C'],
      ['LOT_C', 'VAN_1', '-18°C trở xuống'],
    ]) {
      fireEvent.click(screen.getByTestId(`cargo-lot-${lot}`));
      fireEvent.click(screen.getByRole('button', { name: '+1t' }));
      fireEvent.click(screen.getByTestId(`truck-slot-${slot}`));
      expect(screen.getByRole('alert')).toHaveTextContent(temperature);
      fireEvent.click(screen.getByRole('button', { name: /Xóa phân bổ/i }));
    }

    // Place LOT_B (Fruit +2°C to +8°C) into COLD_STORAGE_HP (-18°C) -> instant temp violation alert
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_B'));
    fireEvent.click(screen.getByRole('button', { name: '+2t' }));
    fireEvent.click(screen.getByTestId('truck-slot-COLD_STORAGE_HP'));
    expect(screen.getByTestId('truck-slot-COLD_STORAGE_HP')).toHaveAttribute('data-violation', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/SAI NHIỆT ĐỘ/i);

    // Unload LOT_B from Cold Storage -> violation clears
    fireEvent.click(screen.getByLabelText(/Dỡ hết Lô #B khỏi Kho lạnh HP/i));
    expect(screen.getByTestId('truck-slot-COLD_STORAGE_HP')).toHaveAttribute('data-violation', 'false');

    // Manually overload VAN_1 (6t > 5t) -> instant QUÁ TẢI +1 TẤN alert
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_A'));
    fireEvent.click(screen.getByRole('button', { name: '+5t' }));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));
    fireEvent.click(screen.getByRole('button', { name: '+1t' }));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));
    expect(screen.getByTestId('truck-slot-VAN_1')).toHaveAttribute('data-violation', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/QUÁ TẢI \+1 TẤN/i);

    fireEvent.click(screen.getByTestId('cargo-lot-LOT_C'));
    fireEvent.click(screen.getByTestId('truck-slot-VAN_1'));
    expect(screen.getByRole('alert')).toHaveTextContent('QUÁ TẢI +2 TẤN');
    expect(screen.getByRole('alert')).toHaveTextContent('Thủy sản đông sâu cần -18°C trở xuống');
  });
});

it('shows edited AI losses for every lot even with overloaded storage', () => {
  const allocation = structuredClone(LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation);
  allocation.LOT_A.TRUCK_20FT = 6;
  allocation.LOT_A.NEXT_DAY_PORT = 2;
  allocation.LOT_A.COLD_STORAGE_HP = 7;
  allocation.LOT_C.COLD_STORAGE_HP = 9;
  allocation.LOT_C.TRUCK_20FT = 1;
  const evaluation = evaluateLogisticsMission({
    allocation, estimatedDamageMillionVnd: 930, contingencyPlanText: 'Điều chỉnh phân bổ',
    aiTriggered: true, elapsedSeconds: 120, editCount: 8, rapidClicksCount: 0,
  });
  expect(evaluation.performance.aiOutcome).toBe('INSUFFICIENT');
  render(<MissionDebrief evaluation={evaluation} onProceedToMatching={() => {}} onRetryMission={() => {}} />);
  expect(screen.getByText(/chưa thể so sánh hiệu quả với phương án tham khảo/)).toBeInTheDocument();
  expect(screen.getByText('Không hợp lệ')).toBeInTheDocument();
  const report = screen.getByTestId('consequence-dispatch-card');
  expect(report).toHaveTextContent('Bơ sữa nhập khẩu hỏng 2 tấn');
  expect(report).toHaveTextContent('400 triệu đồng');
  expect(report).toHaveTextContent('Trái cây nhiệt đới hỏng 2 tấn');
  expect(report).toHaveTextContent('Thủy sản đông sâu hỏng 1 tấn');
  expect(report).toHaveTextContent('252 triệu đồng');
  expect(report).toHaveTextContent('932 triệu đồng');
  expect(screen.getByText('932.000.000đ')).toBeInTheDocument();
  expect(screen.queryByText(/hơn thực tế|Khớp chuẩn/i)).toBeNull();
  expect(screen.getByText(/Chưa đủ dữ liệu hợp lệ để đối chiếu dự toán/)).toHaveTextContent('42/42 tấn');
  expect(screen.getByRole('row', { name: /Xe tải lạnh 20ft/ })).toHaveTextContent(/Đúng tải.*Thủy sản đông sâu hỏng/);
  expect(screen.getByRole('row', { name: /Kho lạnh Hải Phòng/ })).toHaveTextContent(/16 tấn.*QUÁ TẢI/);
  expect(screen.queryByText(/PHẢN BIỆN ĐỘC LẬP XUẤT SẮC/i)).not.toBeInTheDocument();
  expect(screen.getAllByText(/Phương án tham khảo.*160 triệu.*932 triệu/)).toHaveLength(1);
});

it('audits the latest partial allocation on timeout without an official score', () => {
  vi.useFakeTimers();
  try {
    const submit = vi.fn();
    render(<LogisticsDispatchBoard scenario={LOGISTICS_COLDCHAIN_SCENARIO} onSubmit={submit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    act(() => vi.advanceTimersByTime(599500));
    fireEvent.click(screen.getByRole('button', { name: '+1t' }));
    fireEvent.click(screen.getByTestId('truck-slot-COLD_STORAGE_HP'));
    act(() => vi.advanceTimersByTime(500));
    expect(submit).toHaveBeenCalledTimes(1);
    const result = evaluateLogisticsMission(submit.mock.calls[0][0]);
    expect(result.totalAllocatedTons).toBe(1);
    expect(result.performance.score).toBeNull();
    expect(result.performance.errors).toHaveLength(3);
  } finally {
    vi.useRealTimers();
  }
});

it('keeps short AI feedback factual and detailed figures in criterion four', () => {
  const swapped = structuredClone(LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation);
  for (const row of Object.values(swapped)) [row.VAN_1, row.VAN_2] = [row.VAN_2, row.VAN_1];
  const mixed = structuredClone(optimalAllocation);
  Object.assign(mixed.LOT_A, { COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 1 });
  const worse = structuredClone(LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation);
  Object.assign(worse.LOT_A, { TRUCK_20FT: 12, COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 2 });
  for (const [allocation, aiTriggered, expected] of [
    [optimalAllocation, false, /Chưa có dữ liệu về số gợi ý/],
    [optimalAllocation, true, /cải thiện kết quả/],
    [swapped, true, /tương đương phương án tham khảo/],
    [mixed, true, /Phương án khác và có sự đánh đổi/],
    [worse, true, /kém hiệu quả hơn/],
  ] as const) {
    const evaluation = evaluateLogisticsMission({
      allocation, aiTriggered, estimatedDamageMillionVnd: null, contingencyPlanText: 'Xem xét chi phí',
      elapsedSeconds: 120, editCount: 3, rapidClicksCount: 0,
    });
    const page = render(<MissionDebrief evaluation={evaluation} onProceedToMatching={() => {}} onRetryMission={() => {}} />);
    expect(screen.getByText(expected)).toBeInTheDocument();
    expect(screen.getAllByText(evaluation.performance.aiComparison)).toHaveLength(1);
    page.unmount();
  }
});
