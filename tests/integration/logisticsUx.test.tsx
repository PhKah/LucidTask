import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from '../../src/App';
import Board from '../../src/components/missions/LogisticsDispatchBoard';
import { LOGISTICS_COLDCHAIN_SCENARIO as scenario } from '../../src/registry/logistics_coldchain/scenario';
import { ScoringEngine } from '../../src/engine/ScoringEngine';

const key = 'lucidtask.logistics.guide.v1';
const click = (name: RegExp | string) => fireEvent.click(screen.getByRole('button', { name }));
const assign = (lot: string, slot: string) => {
  fireEvent.click(screen.getByTestId('cargo-lot-LOT_' + lot));
  fireEvent.click(screen.getByTestId('truck-slot-' + slot));
};
const explain = (value: string) => fireEvent.change(screen.getByLabelText(/Lý do chọn/), { target: { value } });
const start = () => {
  click(/VÀO BẢNG ĐIỀU PHỐI/);
  click(/VÀO BÀN LÀM VIỆC/);
};
const finish = (invalid: boolean) => {
  click(/AI Co-pilot/i);
  if (invalid) {
    fireEvent.click(screen.getByLabelText(/Dỡ hết Lô #B khỏi Bãi/));
    click('+2t');
    assign('B', 'TRUCK_20FT');
    fireEvent.change(screen.getByLabelText(/Thiệt hại dự kiến/), {target:{value:'0'}});
  }
  explain('1234567890');
  click(/CHỐT LỆNH ĐIỀU PHỐI/);
};
beforeEach(() => localStorage.setItem(key, 'seen'));
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

it('supports skipping even when storage is blocked', async () => {
  vi.resetModules();
  const { default: IsolatedBoard } = await import('../../src/components/missions/LogisticsDispatchBoard');
  const deny = () => { throw Error('blocked'); };
  vi.spyOn(Storage.prototype,'getItem').mockImplementation(deny);
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(deny);
  const page = render(<IsolatedBoard scenario={scenario} onSubmit={vi.fn()} />);
  click('Bỏ qua');
  page.unmount();
  render(<IsolatedBoard scenario={scenario} onSubmit={vi.fn()} />);
  expect(screen.queryByRole('dialog')).toBeNull();
  localStorage.clear();
});

it('excludes only the first guide, keeps edits and submits once on replay timeout', () => {
  vi.useFakeTimers();
  localStorage.clear();
  const submit = vi.fn();
  render(<Board scenario={scenario} onSubmit={submit} />);
  act(() => vi.advanceTimersByTime(610000));
  expect(submit).not.toHaveBeenCalled();
  click('Tiếp tục');
  click('Quay lại');
  for (let i=0;i<5;i++) click('Tiếp tục');
  click('Hoàn tất');
  expect(localStorage.getItem(key)).toBe('seen');
  explain('Giữ nguyên nội dung');
  assign('B','NEXT_DAY_PORT');
  act(() => vi.advanceTimersByTime(300000));
  click(/Hướng dẫn/i);
  fireEvent.keyDown(screen.getByRole('dialog'), {key:'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByDisplayValue('Giữ nguyên nội dung')).toBeInTheDocument();
  click(/Hướng dẫn/i);
  act(() => vi.advanceTimersByTime(301000));
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0][0]).toMatchObject({elapsedSeconds:600, allocation:{LOT_B:{NEXT_DAY_PORT:expect.any(Number)}}});
  expect(submit.mock.calls[0][0].allocation.LOT_B.NEXT_DAY_PORT).toBeGreaterThan(0);
});

it('separates time and temperature alerts for drag, click, AI, unload and reset', () => {
  render(<Board scenario={scenario} onSubmit={vi.fn()} />);
  click('+1t');
  const yard = screen.getByTestId('truck-slot-NEXT_DAY_PORT');
  fireEvent.drop(yard,{dataTransfer:{getData:()=> 'LOT_B'}});
  expect(yard).toHaveTextContent('13 giờ');
  assign('A','NEXT_DAY_PORT');
  assign('C','NEXT_DAY_PORT');
  expect(yard).toHaveTextContent('13 giờ');
  expect(yard).toHaveTextContent('hỏng');
  fireEvent.click(screen.getByLabelText(/Dỡ hết Lô #B khỏi Bãi/));
  expect(yard).not.toHaveTextContent('13 giờ');
  for (const slot of ['TRUCK_20FT','VAN_1','VAN_2','VAN_3']) {
    assign('C',slot);
    expect(screen.getByTestId('truck-slot-'+slot)).toHaveTextContent('hỏng');
  }
  assign('B','COLD_STORAGE_HP');
  expect(screen.getByTestId('truck-slot-COLD_STORAGE_HP')).toHaveTextContent('hỏng');
  click(/Đặt lại/i);
  expect(yard).not.toHaveTextContent('hỏng');
  click(/AI Co-pilot/i);
  expect(yard).toHaveTextContent('13 giờ');
});

it('updates trimmed length and missing cargo without requiring an estimate', () => {
  render(<Board scenario={scenario} onSubmit={vi.fn()} />);
  const submit = screen.getByRole('button',{name:/CHỐT LỆNH ĐIỀU PHỐI/});
  expect(submit).toBeDisabled();
  expect(screen.getByText(/còn 18t/)).toBeInTheDocument();
  click('+1t');
  assign('A','VAN_1');
  expect(screen.getByText(/còn 17t/)).toBeInTheDocument();
  click(/AI Co-pilot/i);
  for (const value of ['            ',' 123456789 ']) {
    explain(value);
    expect(submit).toBeDisabled();
    expect(screen.getByText(new RegExp(value.trim().length+'/10'))).toBeInTheDocument();
  }
  explain('1234567890');
  expect(submit).toBeEnabled();
});

it.each(['fresh','QA','Logistics'])('isolates invalid zero damage after %s and accepts retry', previous => {
  const build = vi.spyOn(ScoringEngine,'buildCompetencyProfile');
  const rank = vi.spyOn(ScoringEngine,'rankPrograms');
  render(<App />);
  if (previous==='QA') {
    click(/VÀO TRẠM SĂN LỖI/);
    click(/VÀO BÀN LÀM VIỆC/);
    click(/CHẶN MỞ BÁN/i);
    fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), {target:{value:'Trùng đơn hàng khi xác nhận thanh toán nhiều lần.'}});
    click(/GỬI BÁO CÁO QA/i);
    expect(screen.queryByText(/Vì sao đây/)).toBeNull();
    click(/Về trang chủ/i);
  }
  start();
  if (previous==='Logistics') {
    finish(false);
    click(/THỬ LẠI NHIỆM VỤ/);
  }
  finish(true);
  const count = previous==='fresh'?0:1;
  expect(build).toHaveBeenCalledTimes(count);
  expect(rank).toHaveBeenCalledTimes(count);
  expect(screen.getByText(/chưa được công nhận/)).toBeInTheDocument();
  expect(screen.queryByText(/Khớp chuẩn|XEM HỒ SƠ BIG FIVE/i)).toBeNull();
  const lesson = screen.getByText(/Vì sao đây/);
  fireEvent.click(lesson);
  expect(lesson.closest('details')).toHaveAttribute('open');
  fireEvent.click(lesson);
  expect(lesson.closest('details')).not.toHaveAttribute('open');
  click(/THỬ LẠI NHIỆM VỤ/);
  finish(false);
  expect(build).toHaveBeenCalledTimes(count+1);
  expect(build.mock.calls[count][1]).toBe(previous==='QA'?2:1);
  expect(screen.getByText(/Bài học từ công việc/)).toBeInTheDocument();
});

it('keeps an active attempt when cancelling navigation and rejects incomplete timeout', () => {
  vi.useFakeTimers();
  vi.spyOn(window,'confirm').mockReturnValue(false);
  const build = vi.spyOn(ScoringEngine,'buildCompetencyProfile');
  render(<App />);
  start();
  explain('Chưa đủ hàng');
  click(/Về trang chủ/i);
  expect(screen.getByDisplayValue('Chưa đủ hàng')).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(601000));
  expect(screen.getByText(/chưa được công nhận/)).toBeInTheDocument();
  expect(build).not.toHaveBeenCalled();
});
