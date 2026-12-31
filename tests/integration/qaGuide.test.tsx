import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../src/App';
import QaDataWorkbench from '../../src/components/missions/QaDataWorkbench';
import { telemetryBus } from '../../src/engine/TelemetryBus';
import { IndustryRegistry } from '../../src/registry';

const scenario = IndustryRegistry.getQaScenario();
const dialog = () => screen.getByRole('dialog', { name: 'Hướng dẫn QA' });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const advance = (seconds: number) => act(() => { vi.advanceTimersByTime(seconds * 1000); });
const next = () => click('Tiếp tục');
const start = () => { click(/VÀO TRẠM SĂN LỖI/i); click(/VÀO BÀN LÀM VIỆC/i); };
const board = () => {
  const submit = vi.fn();
  render(<QaDataWorkbench scenario={scenario} onSubmit={submit} />);
  return submit;
};
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

it('previews all six steps without logging actions, solving the task or starting the timer', () => {
  const submit = board();
  const count = telemetryBus.getEventCount();
  expect(dialog()).toHaveTextContent('Bước 1/6 · Chưa tính giờ');
  next();
  click('Quay lại');
  expect(dialog()).toHaveTextContent('Bước 1/6');
  next();
  next();
  for (const rule of scenario.rules) expect(within(dialog()).getByText(rule.code)).toBeInTheDocument();
  expect(dialog()).not.toHaveTextContent(/DH-\d+|NODE_|Bước 5 trừ/);
  next();
  expect(screen.getByTestId('flow-node-NODE_1')).toBeInTheDocument();
  next();
  next();
  advance(620);
  expect(dialog()).toHaveTextContent('Bước 6/6');
  expect(telemetryBus.getEventCount()).toBe(count);
  click('Hoàn tất');
  expect(button('Hướng dẫn')).toHaveFocus();
  expect(screen.getByRole('tab', { name: /Bảng 15/i })).toHaveAttribute('aria-selected', 'true');
  expect(button(/GỬI BÁO CÁO QA/i)).toBeDisabled();
  expect(button('Mở sơ đồ thanh toán')).toBeInTheDocument();
  advance(1);
  expect(screen.getByText('09:59')).toBeInTheDocument();
  advance(599);
  expect(submit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    elapsedSeconds: 600, tabSwitchCount: 0, flowOpened: false, flaggedOrders: {}, flaggedNodes: {},
    aiTriggered: false, releaseDecision: null,
  }));
});

it.each(['first', 'middle', 'escape'])('starts the deadline on dismissal via %s', mode => {
  board();
  if (mode === 'middle') { next(); next(); }
  if (mode === 'escape') fireEvent.keyDown(dialog(), { key: 'Escape' });
  else click('Bỏ qua');
  advance(2);
  expect(screen.getByText('09:58')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
  board();
  expect(dialog()).toHaveTextContent('Bước 1/6');
});

it('restores the active tab and keeps both flags, AI, decision and note through replay and expiry', () => {
  const submit = board();
  click('Bỏ qua');
  fireEvent.click(screen.getByTestId('order-cell-ORD-13-address'));
  click('LỖI SĐT HOẶC ĐỊA CHỈ');
  click('Mở sơ đồ thanh toán');
  const node = scenario.flowNodes[2];
  const option = node.bugOptions[0];
  fireEvent.click(screen.getByTestId('flow-node-' + node.id).querySelector('button')!);
  click(option.label);
  click(/AI Co-pilot/i);
  click(/CHẶN MỞ BÁN/i);
  fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), { target: { value: 'Lý do kiểm thử' } });
  advance(30);
  click('Hướng dẫn');
  expect(dialog()).toHaveTextContent('Đồng hồ vẫn chạy');
  next();
  advance(10);
  click('Bỏ qua');
  expect(screen.getByRole('tab', { name: /Sơ Đồ Luồng/i })).toHaveAttribute('aria-selected', 'true');
  expect(button(/GỬI BÁO CÁO QA/i)).toBeEnabled();
  expect(screen.getByText('09:20')).toBeInTheDocument();
  click('Hướng dẫn');
  advance(561);
  expect(screen.queryByRole('dialog')).toBeNull();
  click(/GỬI BÁO CÁO QA/i);
  expect(submit).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    elapsedSeconds: 600, flowOpened: true, tabSwitchCount: 1, aiTriggered: true,
    flaggedOrders: { 'ORD-13': 'MISSING_OR_CORRUPT_FIELD' }, flaggedNodes: { [node.id]: option.id },
    releaseDecision: 'BLOCK_RELEASE', bugReportNote: 'Lý do kiểm thử',
  }));
});

it('shows both guides after a confirmed reset even before any submission', () => {
  localStorage.setItem('lucidtask.logistics.guide.v1', 'seen');
  render(<App />);
  expect(screen.queryByRole('dialog')).toBeNull();
  start();
  expect(dialog()).toBeInTheDocument();
  cleanup();
  render(<App />);
  start();
  click('Bỏ qua');
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  click(/Về trang chủ/i);
  const reset = 'Bắt đầu phiên mới';
  click(reset);
  click('Hủy');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(localStorage.getItem('lucidtask.logistics.guide.v1')).toBe('seen');
  click(reset);
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: reset }));
  start();
  expect(dialog()).toBeInTheDocument();
  click('Bỏ qua');
  click(/Về trang chủ/i);
  click(/VÀO BẢNG ĐIỀU PHỐI/i);
  click(/VÀO BÀN LÀM VIỆC/i);
  expect(screen.getByRole('dialog', { name: 'Hướng dẫn điều phối' })).toBeInTheDocument();
});

it('shows the guide every attempt even if storage is denied', () => {
  const deny = () => { throw new DOMException('blocked'); };
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) vi.spyOn(Storage.prototype, method).mockImplementation(deny);
  board();
  click('Bỏ qua');
  expect(screen.queryByRole('dialog')).toBeNull();
  cleanup();
  board();
  expect(dialog()).toHaveTextContent('Bước 1/6');
});
