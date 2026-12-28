import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../src/App';
import { telemetryBus } from '../../src/engine/TelemetryBus';

const button = (name: RegExp | string) => screen.getByRole('button', { name });
const click = (name: RegExp | string) => fireEvent.click(button(name));
const wait = (seconds: number) => act(() => { vi.advanceTimersByTime(seconds * 1000); });
const pilot = /AI Co-pilot/i;

afterEach(() => { cleanup(); vi.useRealTimers(); });

it.each(['Logistics', 'QA'])('%s accumulates hints, respects the deadline and resets on retry', mission => {
  vi.useFakeTimers();
  const logistics = mission === 'Logistics';
  localStorage.setItem('lucidtask.logistics.guide.v1', 'seen');
  sessionStorage.setItem('lucidtask.qa.guide.v1', 'seen');
  render(<App />);
  click(logistics ? /VÀO BẢNG ĐIỀU PHỐI/i : /VÀO TRẠM SĂN LỖI/i);
  click(/VÀO BÀN LÀM VIỆC/i);
  wait(610);
  expect(screen.getByRole('dialog')).toHaveTextContent('Bước 1/6');
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  const field = screen.getByLabelText(logistics ? /Lý do chọn/ : /Tóm tắt lỗi/);
  fireEvent.change(field, { target: { value: 'Giữ nguyên bài đang làm' } });
  const submitted = telemetryBus.getEventsByType('mission_submitted').length;
  const viewed = telemetryBus.getEventsByType('ai_advice_viewed').length;
  expect(button(pilot)).toHaveTextContent('0/3');
  expect(screen.queryByText(/1. Định hướng/)).toBeNull();
  for (const n of [1, 2, 3]) {
    click(pilot);
    const list = screen.getByRole('region', { name: 'Gợi ý có sẵn' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(n);
    expect(list).toHaveTextContent('1. Định hướng');
    click('Đóng gợi ý');
    expect(button(pilot)).toHaveFocus();
    click(pilot);
    expect(button(pilot)).toHaveTextContent(n + '/3');
    wait(10);
  }
  for (let i = 0; i < 5; i++) click(pilot);
  expect(telemetryBus.getEventsByType('ai_advice_viewed')).toHaveLength(viewed + 3);
  expect(field).toHaveValue('Giữ nguyên bài đang làm');
  expect(screen.getByText('09:30')).toBeInTheDocument();
  if (logistics) expect(screen.getByTestId('slot-tonnage-TRUCK_20FT')).toHaveTextContent('0/15t');
  else {
    expect(screen.getByText('CHƯA MỞ')).toBeInTheDocument();
    expect(button(/GỬI BÁO CÁO QA/)).toBeDisabled();
  }
  wait(571);
  expect(telemetryBus.getEventsByType('mission_submitted')).toHaveLength(submitted + 1);
  expect(screen.getByText('Đã sử dụng 3/3 gợi ý.')).toBeInTheDocument();
  expect(screen.getByText(/chưa được công nhận/i)).toBeInTheDocument();
  click(/THỬ LẠI NHIỆM VỤ/i);
  expect(screen.getByRole('dialog')).toHaveTextContent('Bước 1/6');
  click('Bỏ qua');
  expect(button(pilot)).toHaveTextContent('0/3');
  expect(screen.getByText('10:00')).toBeInTheDocument();
});

it.each(['Logistics', 'QA'])('%s reserves toolbar space for the longest hint label and last-minute warning', mission => {
  vi.useFakeTimers();
  render(<App />);
  click(mission === 'Logistics' ? /VÀO BẢNG ĐIỀU PHỐI/i : /VÀO TRẠM SĂN LỖI/i);
  click(/VÀO BÀN LÀM VIỆC/i);
  click('Bỏ qua');
  const timer = screen.getByRole('timer');
  const trigger = button(pilot);
  // jsdom checks the sizing contract. Pixel positions are measured in Chrome.
  const checkSizing = (time: string) => {
    expect(timer).toHaveClass('w-28', 'h-9', 'shrink-0', 'whitespace-nowrap');
    expect(within(timer).getByText(time)).toHaveClass('tabular-nums', 'w-14', 'shrink-0');
    expect(trigger).toHaveClass('w-[9.25rem]', 'max-w-full', 'shrink-0');
  };
  checkSizing('10:00');
  for (let n = 1; n <= 3; n++) {
    fireEvent.click(trigger);
    expect(trigger).toHaveTextContent(n + '/3');
    checkSizing('10:00');
    click('Đóng gợi ý');
    expect(trigger).toHaveTextContent(n + '/3 · Mở lại');
    expect(trigger).toHaveAccessibleName(/AI Co-pilot.*Mở lại/);
    checkSizing('10:00');
    fireEvent.click(trigger);
  }
  click('Đóng gợi ý');
  let elapsed = 0;
  for (const second of [1, 5, 6, 7, 50, 51, 539, 540, 541, 590, 599]) {
    wait(second - elapsed);
    elapsed = second;
    checkSizing(new Date((600 - second) * 1000).toISOString().slice(14, 19));
    expect(Boolean(within(timer).queryByText('GIỜ G'))).toBe(second >= 540);
    expect(button(pilot)).toBe(trigger);
  }
  wait(1);
  expect(screen.queryByRole('timer')).toBeNull();
  expect(screen.getByText('Đã sử dụng 3/3 gợi ý.')).toBeInTheDocument();
});
