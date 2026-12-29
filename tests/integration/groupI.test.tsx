import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../src/App';
import { loadSession } from '../../src/storage/careerSessionStorage';

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const expire = () => act(() => { vi.advanceTimersByTime(601000); });
const estimate = (value: string) => fireEvent.change(screen.getByLabelText(/Thiệt hại dự kiến/), {target:{value}});
const start = (qa = false) => {
  vi.useFakeTimers();
  render(<App />);
  click(qa ? /VÀO TRẠM SĂN LỖI/ : /VÀO BẢNG ĐIỀU PHỐI/);
  click(/VÀO BÀN LÀM VIỆC/);
  click('Bỏ qua');
};
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('uses a single tab stop, distinct column names and no automatic tags', () => {
  start(true);
  const row = screen.getByTestId('order-row-ORD-05');
  const cells = within(row).getAllByRole('button');
  const columns = ['Mã đơn','Ngày đặt','Khách hàng','Số điện thoại','Sản phẩm','Số lượng','Đơn giá','Thành tiền','Địa chỉ','Cờ QA'];
  expect(screen.getByRole('table').querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  for (const [index,label] of columns.entries()) {
    const cell = cells[index];
    if (index) {
      fireEvent.keyDown(cells[index-1], {key:'ArrowRight'});
      expect(cell).toHaveFocus();
    }
    fireEvent.click(cell);
    const picker = screen.getByRole('group', {name:'Loại lỗi'});
    expect(picker).toHaveTextContent('Cột ' + label);
    expect(within(picker).getAllByRole('button',{pressed:false})).toHaveLength(4);
    fireEvent.keyDown(picker,{key:'Escape'});
    expect(cell).toHaveFocus();
  }
  fireEvent.keyDown(cells[5],{key:'ArrowDown'});
  expect(screen.getByTestId('order-cell-ORD-06-quantity')).toHaveFocus();
  fireEvent.click(cells[3]);
  click('TRÙNG ĐƠN');
  fireEvent.click(screen.getByTestId('order-cell-ORD-10-productName'));
  click('LỖI NGÀY');
  click(/CHẶN MỞ BÁN/);
  expire();
  const original = screen.getByText('DH-1105').parentElement!;
  const partner = screen.getByText('DH-1110').parentElement!;
  expect(original).toHaveTextContent('Thẻ bạn chọn · TRÙNG ĐƠN');
  expect(partner).toHaveTextContent('Thẻ bạn chọn · LỖI NGÀY');
  expect(partner.parentElement).toHaveTextContent('BÁO NHẦM');
}, 15000);

it.each([false,true])('keeps liked but unobserved activity after reload, report and copy, QA=%s', async qa => {
  start(qa);
  if (qa) {
    click(/CHẶN MỞ BÁN/);
    fireEvent.change(screen.getByLabelText(/Tóm tắt lỗi/), {target:{value:'Dở'}});
  } else {
    click('Hết');
    for (const lot of ['A','B','C']) {
      fireEvent.click(screen.getByTestId('cargo-lot-LOT_'+lot));
      fireEvent.click(screen.getByTestId('truck-slot-NEXT_DAY_PORT'));
    }
  }
  expire();
  expect(screen.getByText(qa ? /Giải trình chưa hoàn thành khi hết giờ/ : /Chưa có giải trình khi hết giờ/)).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('button',{name:'Thích'})[1]);
  cleanup();
  render(<App />);
  click(/Xem hồ sơ.*1\/2/i);
  expect(screen.getByText('Chưa đủ dữ liệu đánh giá')).toBeInTheDocument();
  expect(screen.queryByText(/Vừa thích vừa làm tốt|Thích và có thể luyện thêm/i)).toBeNull();
  expect(screen.getAllByText(/Đồng hạng \d/).length).toBeGreaterThan(1);
  fireEvent.click(screen.getAllByRole('button',{name:'CHỌN CHƯƠNG TRÌNH NÀY'})[0]);
  click(/MỞ KHÓA DANH TÍNH/);
  click(/TIẾN VÀO BÁO CÁO/);
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', {clipboard:{writeText}});
  await act(async()=>click('Sao chép tóm tắt'));
  expect(writeText.mock.calls[0][0]).toContain('chưa đủ dữ liệu thực hành');
  expect(writeText.mock.calls[0][0]).not.toContain('con không thích');
  expect(screen.getByText(/chưa đủ dữ liệu thực hành/i)).toBeInTheDocument();
  const print = vi.spyOn(window,'print').mockImplementation(()=>{});
  click(/In A4/);
  expect(print).toHaveBeenCalledOnce();
});

it('accepts automatic optimal submission, rounds to dong and preserves it through a failed retry', () => {
  start();
  const place = (lot: string, size: string, slot: string, n = 1) => {
    fireEvent.click(screen.getByTestId('cargo-lot-LOT_'+lot));
    click(size);
    for (let i=0;i<n;i++) fireEvent.click(screen.getByTestId('truck-slot-'+slot));
  };
  place('C','Hết','COLD_STORAGE_HP');
  place('A','+5t','TRUCK_20FT',3);
  place('A','+1t','VAN_1');
  place('A','+2t','COLD_STORAGE_HP');
  place('B','+2t','VAN_1',2);
  place('B','+5t','VAN_2');
  place('B','+5t','VAN_3');
  estimate('abc');
  expect(screen.getByText(/Dự toán không hợp lệ/)).toBeInTheDocument();
  estimate('72,0000005');
  expect(screen.getByText(/Làm tròn đến đồng/)).toHaveTextContent('72.000.001đ');
  estimate('72,0000004');
  expect(screen.getByText(/Làm tròn đến đồng/)).toHaveTextContent('72.000.000đ');
  click(/Sổ tay nghiệp vụ/);
  expire();
  expect(screen.getByText(/Chưa có giải trình khi hết giờ/)).toBeInTheDocument();
  expect(screen.getByTestId('logistics-performance')).toHaveTextContent('100 / 100');
  expect(screen.getByText(/Dự toán thiệt hại \(làm tròn/)).toHaveTextContent('72.000.000đ');
  expect(screen.queryByText(/Khớp chuẩn/)).toBeNull();
  expect(screen.getByText(/Bằng thiệt hại sau khi làm tròn/)).toBeInTheDocument();
  const valid = loadSession();
  click(/THỬ LẠI NHIỆM VỤ/);
  click('Bỏ qua');
  place('A','+5t','TRUCK_20FT');
  estimate('72');
  click(/AI Co-pilot/i);
  expire();
  expect(screen.getByText(/Chưa đủ dữ liệu hợp lệ để đối chiếu/)).toHaveTextContent('5/42 tấn, còn thiếu 37 tấn');
  expect(screen.queryByText(/Khớp chuẩn|hơn thực tế/)).toBeNull();
  cleanup();
  render(<App />);
  expect(loadSession()).toEqual(valid);
  expect(loadSession().profile?.average).toBe(100);
});
