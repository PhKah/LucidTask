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
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
};
function manualPlan() {
  click('Hết');
  assign('C','COLD_STORAGE_HP');
  click('+5t');
  for (let i=0;i<3;i++) assign('A','TRUCK_20FT');
  assign('A','VAN_1');
  assign('B','VAN_2');
  assign('B','VAN_3');
  click('+2t');
  assign('B','VAN_1');
  assign('B','NEXT_DAY_PORT');
}
const finish = (invalid: boolean) => {
  manualPlan();
  click(/^AI Co-pilot/i);
  if (invalid) {
    fireEvent.click(screen.getByLabelText(/Dỡ hết Lô #B khỏi Bãi/));
    click('+2t');
    assign('B', 'TRUCK_20FT');
    fireEvent.change(screen.getByLabelText(/Thiệt hại dự kiến/), {target:{value:'0'}});
  }
  explain('Chọn xe lạnh');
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
  expect(screen.getByRole('dialog')).toHaveTextContent('Bước 1/6');
  localStorage.removeItem(key);
});

it('excludes only the first guide, keeps edits and submits once on replay timeout', () => {
  vi.useFakeTimers();
  localStorage.removeItem(key);
  const submit = vi.fn();
  render(<Board scenario={scenario} onSubmit={submit} />);
  act(() => vi.advanceTimersByTime(610000));
  expect(submit).not.toHaveBeenCalled();
  click('Tiếp tục');
  click('Quay lại');
  for (let i=0;i<5;i++) click('Tiếp tục');
  click('Hoàn tất');
  expect(localStorage.getItem(key)).toBeNull();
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
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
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
  click(/Xóa phân bổ/i);
  expect(yard).not.toHaveTextContent('hỏng');
  click(/AI Co-pilot/i);
  expect(yard).not.toHaveTextContent('13 giờ');
});

it('updates trimmed length and missing cargo without requiring an estimate', () => {
  render(<Board scenario={scenario} onSubmit={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  const submit = screen.getByRole('button',{name:/CHỐT LỆNH ĐIỀU PHỐI/});
  expect(submit).toBeDisabled();
  expect(screen.getByText(/còn 18t/)).toBeInTheDocument();
  click('+1t');
  assign('A','VAN_1');
  expect(screen.getByText(/còn 17t/)).toBeInTheDocument();
  for (let i=0;i<3;i++) {
    click(/AI Co-pilot/i);
    click(/Đóng gợi ý/);
    expect(screen.getByTestId('slot-tonnage-VAN_1')).toHaveTextContent('1/5t');
  }
  click(/Xóa phân bổ/);
  manualPlan();
  for (const value of ['            ',' 123456789 ', '1234567890', '!!!!!!????', '😀😀😀😀😀😀😀😀😀😀']) {
    explain(value);
    expect(submit).toBeDisabled();
    expect(screen.getByText(new RegExp(Array.from(value.trim()).length+'/10'))).toBeInTheDocument();
  }
  explain('Chọn xe lạnh');
  expect(submit).toBeEnabled();
});

it.each(['fresh','QA','Logistics'])('isolates invalid zero damage after %s and accepts retry', previous => {
  const build = vi.spyOn(ScoringEngine,'buildCompetencyProfile');
  const rank = vi.spyOn(ScoringEngine,'rankPrograms');
  render(<App />);
  if (previous==='QA') {
    click(/VÀO TRẠM SĂN LỖI/);
    click(/VÀO BÀN LÀM VIỆC/);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    click(/CHẶN MỞ BÁN/i);
    fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), {target:{value:'Trùng đơn hàng khi xác nhận thanh toán nhiều lần.'}});
    fireEvent.click(screen.getByRole('tab',{name:/Sơ Đồ Luồng 7 Bước/i}));
    click(/GỬI BÁO CÁO QA/i);
    expect(screen.queryByText(/Vì sao đây/)).toBeNull();
    click(/Về trang chủ/i);
  }
  start();
  if (previous==='Logistics') {
    finish(false);
    click(/THỬ LẠI NHIỆM VỤ/);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  }
  const saved = sessionStorage.getItem('lucidtask.careerSession.v1');
  expect(Boolean(saved)).toBe(previous !== 'fresh');
  finish(true);
  expect(sessionStorage.getItem('lucidtask.careerSession.v1')).toBe(saved);
  const count = previous==='fresh'?0:1;
  expect(build).toHaveBeenCalledTimes(count);
  expect(rank).toHaveBeenCalledTimes(count);
  expect(screen.getByText(/chưa được công nhận/)).toBeInTheDocument();
  expect(screen.queryByText(/Khớp chuẩn|XEM HỒ SƠ TRẢI NGHIỆM/i)).toBeNull();
  const lesson = screen.getByText(/Vì sao đây/);
  fireEvent.click(lesson);
  expect(lesson.closest('details')).toHaveAttribute('open');
  fireEvent.click(lesson);
  expect(lesson.closest('details')).not.toHaveAttribute('open');
  click(/THỬ LẠI NHIỆM VỤ/);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  finish(false);
  expect(build).toHaveBeenCalledTimes(count+1);
  expect(build.mock.results[count].value.experiences).toHaveLength(previous==='QA'?2:1);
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

const estimate = (value: string) => fireEvent.change(screen.getByLabelText(/Thiệt hại dự kiến/), {target:{value}});

it('validates optional estimates without clearing cargo or explanation', () => {
  const submit = vi.fn();
  render(<Board scenario={scenario} onSubmit={submit} />);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  click(/AI Co-pilot/i);
  manualPlan();
  explain('Ưu tiên giao hàng');
  const button = screen.getByRole('button', {name:/CHỐT LỆNH ĐIỀU PHỐI/});
  const field = screen.getByLabelText(/Thiệt hại dự kiến/);
  for (const value of ['NaN','Infinity','123abc','1e900','9007199255','1,2.3','-5']) {
    fireEvent.input(field,{target:{value},inputType:'insertFromPaste'});
    expect(field).toHaveAttribute('aria-invalid','true');
    expect(button).toBeDisabled();
  }
  expect(screen.getByText(/không thể nhỏ hơn 0/)).toBeInTheDocument();
  for (const value of ['72','0','34.5','-5','','31,5']) {
    estimate(value);
    if (value !== '-5') {
      expect(field).toHaveAttribute('aria-invalid','false');
      expect(button).toBeEnabled();
    }
  }
  fireEvent.click(button);
  expect(submit).toHaveBeenCalledWith(expect.objectContaining({
    estimatedDamageMillionVnd:31.5, allocation:scenario.aiCopilotTrapAllocation, contingencyPlanText:'Ưu tiên giao hàng',
  }));
});

it('explains an invalid estimate on timeout and does not call it blank', () => {
  vi.useFakeTimers();
  render(<App />);
  start();
  click(/AI Co-pilot/i);
  manualPlan();
  explain('Ưu tiên giao hàng');
  estimate('-5');
  act(()=>vi.advanceTimersByTime(600000));
  expect(screen.getByText(/Khi hết giờ, dự toán không hợp lệ/)).toBeInTheDocument();
  expect(screen.queryByText(/Bạn đã bỏ trống/)).toBeNull();
  expect(screen.getByText(/Báo cáo kết quả nhiệm vụ/i)).toBeInTheDocument();
  expect(screen.getByText(/Đối chiếu phương án tham khảo/)).toBeInTheDocument();
  expect(screen.getByText(/tương đương phương án tham khảo. 2 tấn/)).toBeInTheDocument();
  expect(screen.getAllByText(/Phương án tham khảo làm hỏng/)).toHaveLength(1);
});

it('clears manual allocations and closes advice, retaining the original deadline', () => {
  vi.useFakeTimers();
  const submit = vi.fn();
  render(<Board scenario={scenario} onSubmit={submit} />);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  estimate('72');
  explain('Ưu tiên giao hàng');
  act(()=>vi.advanceTimersByTime(120000));
  assign('C','VAN_1');
  click('Xóa phân bổ');
  expect(screen.getByTestId('slot-tonnage-VAN_1')).toHaveTextContent('0/5t');
  click(/AI Co-pilot/i);
  click('Xóa phân bổ');
  expect(screen.queryByTestId('ai-copilot-banner')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText(/còn 18t.*còn 14t.*còn 10t/)).toBeInTheDocument();
  act(()=>vi.advanceTimersByTime(480000));
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0][0]).toMatchObject({aiTriggered:true, estimatedDamageMillionVnd:72, contingencyPlanText:'Ưu tiên giao hàng'});
});

it('resets scroll on screen changes only, including retry and returning home', () => {
  const scroll = vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
  vi.spyOn(window,'scrollY','get').mockReturnValue(67);
  render(<App />);
  start();
  scroll.mockClear();
  estimate('0');
  explain('Ưu tiên giao hàng');
  assign('A','VAN_1');
  expect(scroll).not.toHaveBeenCalled();
  finish(false);
  expect(scroll).toHaveBeenCalledTimes(1);
  click(/THỬ LẠI NHIỆM VỤ/);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  expect(scroll).toHaveBeenCalledTimes(2);
  finish(false);
  click(/Về trang chủ/i);
  expect(scroll).toHaveBeenCalledTimes(4);
  expect(scroll).toHaveBeenLastCalledWith({top:0,left:0,behavior:'instant'});
});

it('keeps both experiences at home and shares the same evidence with the family report', () => {
  render(<App />);
  start();
  finish(false);
  fireEvent.click(screen.getAllByRole('button',{name:'Thích'})[0]);
  fireEvent.click(screen.getAllByRole('button',{name:'Bình thường'})[0]);
  fireEvent.click(screen.getAllByRole('button',{name:'Bỏ qua'})[0]);
  expect(screen.getByTestId('labor-reflection-feedback')).toHaveTextContent('0/4');
  fireEvent.click(screen.getAllByRole('button',{name:'Không thích'})[0]);
  click(/Về trang chủ/);
  click(/VÀO TRẠM SĂN LỖI/);
  click(/VÀO BÀN LÀM VIỆC/);
  fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
  click(/CHẶN MỞ BÁN/i);
  fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), {target:{value:'Kiểm tra lại quy trình thanh toán của khách.'}});
  fireEvent.click(screen.getByRole('tab',{name:/Sơ Đồ Luồng 7 Bước/i}));
  click(/GỬI BÁO CÁO QA/i);
  fireEvent.click(screen.getAllByRole('button',{name:'Thích'})[0]);
  click(/Về trang chủ/);
  click(/Xem hồ sơ · Đã trải nghiệm 2/);
  expect(screen.queryByRole('button',{name:/Thử thêm/})).toBeNull();
  const evidence = screen.getAllByRole('article').map(a => a.textContent);
  expect(evidence).toHaveLength(2);
  expect(screen.getByText('76/100')).toBeVisible();
  expect(screen.getByText('10/100')).toBeVisible();
  expect(screen.queryByText('43/100')).toBeNull();
  expect(screen.getByRole('button',{name:/MỞ KHÓA DANH TÍNH/})).toBeDisabled();
  fireEvent.click(screen.getAllByRole('button',{name:/CHỌN CHƯƠNG TRÌNH NÀY/})[0]);
  click(/MỞ KHÓA DANH TÍNH/);
  click(/TIẾN VÀO BÁO CÁO/);
  expect(screen.getAllByRole('article').map(a => a.textContent)).toEqual(evidence);
  expect(screen.getByText('76/100')).toBeVisible();
  expect(screen.getByText('10/100')).toBeVisible();
  expect(screen.queryByText('43/100')).toBeNull();
  expect(document.body.textContent).not.toMatch(/185 triệu|độ tin cậy|% tương thích|NaN|Infinity/i);
});
