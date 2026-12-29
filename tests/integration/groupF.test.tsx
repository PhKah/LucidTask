import { StrictMode } from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../../src/App';
import QaDataWorkbench from '../../src/components/missions/QaDataWorkbench';
import { evaluateQaDataMission } from '../../src/engine/MissionEvaluators';
import { telemetryBus } from '../../src/engine/TelemetryBus';
import { IndustryRegistry } from '../../src/registry';
import { loadSession, sessionKey } from '../../src/storage/careerSessionStorage';


afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });
const scenario = IndustryRegistry.getQaScenario();
const button = (name: RegExp | string) => screen.getByRole('button', { name });
const click = (name: RegExp | string) => fireEvent.click(button(name));
const send = /GỬI BÁO CÁO QA/i;
const quick = 'Mở sơ đồ thanh toán';
const label = 'LỖI SĐT HOẶC ĐỊA CHỈ';
const note = () => fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), { target: { value: 'Kiểm tra đủ các đơn' } });
const board = () => {
  const submit = vi.fn();
  render(<QaDataWorkbench scenario={scenario} onSubmit={submit} />);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  return submit;
};

it('uses the same category for phone, address and order code, including replace and remove', () => {
  const submit = board();
  fireEvent.click(screen.getByText('DH-1113'));
  click(label);
  const address = screen.getByTestId('order-cell-ORD-13-address');
  fireEvent.click(address);
  expect(button(label)).toHaveAttribute('aria-pressed', 'true');
  click('LỖI NGÀY');
  fireEvent.click(address);
  click(/Gỡ thẻ/);
  expect(screen.getByRole('tab', { name: /Bảng 15.*0 lỗi/i })).toBeInTheDocument();
  for (const order of scenario.orders.filter(o => o.expectedDefect)) {
    const field = order.id === 'ORD-06' ? 'phone' : 'address';
    fireEvent.click(screen.getByTestId(`order-cell-${order.id}-${field}`));
    click(scenario.rules.find(r => r.id === order.expectedDefect)!.code);
  }
  click(/CHẶN MỞ BÁN/i);
  note();
  expect(button(send)).toBeDisabled();
  click(quick);
  click(send);
  const sub = submit.mock.calls[0][0];
  expect(Object.keys(sub.flaggedOrders)).toHaveLength(8);
  for (const id of ['ORD-06', 'ORD-13']) expect(sub.flaggedOrders[id]).toBe('MISSING_OR_CORRUPT_FIELD');
  expect(evaluateQaDataMission(sub).performance.score).toBe(55);
});

it.each([true, false])('requires both tabs but no flags, block=%s', block => {
  const submit = board();
  const grid = screen.getByRole('tab', { name: /Bảng 15/i });
  expect(grid).toHaveAttribute('aria-selected', 'true');
  expect(button(send)).toBeDisabled();
  click(block ? /CHẶN MỞ BÁN/i : /CHO MỞ BÁN/i);
  note();
  click(send);
  expect(submit).not.toHaveBeenCalled();
  click(quick);
  fireEvent.click(grid);
  fireEvent.click(screen.getByRole('tab', { name: /Sơ Đồ Luồng/i }));
  fireEvent.click(grid);
  click(send);
  expect(evaluateQaDataMission(submit.mock.calls[0][0]).performance.score).toBe(block ? 10 : 0);
});

it.each([[false, false], [false, true], [true, true]])('expires once, flow=%s decision=%s', (flow, decided) => {
  vi.useFakeTimers();
  const submit = board();
  if (flow) click(quick);
  if (decided) click(/CHẶN MỞ BÁN/i);
  note();
  act(() => { vi.advanceTimersByTime(601000); });
  click(send);
  expect(submit).toHaveBeenCalledTimes(1);
  const sub = submit.mock.calls[0][0];
  expect(sub.flowOpened).toBe(flow);
  expect(evaluateQaDataMission(sub).performance.score).toBe(decided ? 10 : null);
});

function finishQa() {
  click(/VÀO TRẠM SĂN LỖI/i);
  click(/VÀO BÀN LÀM VIỆC/i);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  click(quick);
  click(/CHO MỞ BÁN/i);
  note();
  click(send);
}

it('restores zero in StrictMode without resubmission and clears only after confirmation', () => {
  render(<App />);
  finishQa();
  const count = telemetryBus.getEventCount();
  cleanup();
  render(<StrictMode><App /></StrictMode>);
  expect(telemetryBus.getEventCount()).toBe(count);
  expect(loadSession().profile?.average).toBe(0);
  const reset = 'Bắt đầu phiên mới';
  click(reset);
  click('Hủy');
  expect(button(/Xem hồ sơ.*1\/2/i)).toBeInTheDocument();
  sessionStorage.setItem('other', 'safe');
  localStorage.setItem('lucidtask.logistics.guide.v1', 'seen');
  click(reset);
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: reset }));
  expect(sessionStorage.getItem(sessionKey)).toBeNull();
  expect(sessionStorage.getItem('other')).toBe('safe');
  sessionStorage.removeItem('other');
  expect(localStorage.getItem('lucidtask.logistics.guide.v1')).toBeNull();
  expect(telemetryBus.getEventCount()).toBe(0);
  expect(screen.getByText(/Chưa hoàn thành nhiệm vụ nào/i)).toBeInTheDocument();
});

it('still shows the profile in memory when storage is full', () => {
  render(<App />);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('quota', 'QuotaExceededError'); });
  finishQa();
  click(/Về trang chủ/i);
  expect(button(/Xem hồ sơ.*1\/2/i)).toBeInTheDocument();
  expect(screen.getByText(/Không thể cập nhật bộ nhớ/i)).toBeInTheDocument();
});

it('persists edits, clears skipped answers and replaces a retry without increasing progress', () => {
  render(<App />);
  finishQa();
  const answer = (name: string) => fireEvent.click(screen.getAllByRole('button', { name })[0]);
  answer('Thích');
  expect(loadSession().records.IND_QA_DATA?.answers).toEqual({ data: 'EXCITED' });
  answer('Bỏ qua');
  expect(loadSession().records.IND_QA_DATA?.answers).toEqual({});
  click(/THỬ LẠI NHIỆM VỤ/i);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  click(/CHẶN MỞ BÁN/i);
  note();
  expect(button(send)).toBeDisabled();
  click(quick);
  click(/AI Co-pilot/i);
  click(/Đóng gợi ý/i);
  click('Xóa thẻ');
  click(send);
  expect(loadSession().profile?.experiences.map(e => e.score)).toEqual([10]);
});

it('does not infer flow performance after expiry without opening the diagram', () => {
  vi.useFakeTimers();
  render(<App />);
  click(/VÀO TRẠM SĂN LỖI/i);
  click(/VÀO BÀN LÀM VIỆC/i);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  click(/CHẶN MỞ BÁN/i);
  act(() => { vi.advanceTimersByTime(601000); });
  expect(screen.getByText(/Bạn chưa mở sơ đồ thanh toán trước khi hết giờ/i)).toBeInTheDocument();
  const row = loadSession().profile?.experiences[0];
  expect(row?.score).toBe(10);
  expect(row?.observations.map(o => o.activity)).toEqual(['data', 'flow', 'release']);
  expect(row?.observations[1]).toMatchObject({ level: 'unknown', fact: expect.stringContaining('Chưa mở sơ đồ') });
});
