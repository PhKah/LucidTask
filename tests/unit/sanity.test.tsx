import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import RulebookPopover from '../../src/components/missions/RulebookPopover';
import { telemetryBus } from '../../src/engine/TelemetryBus';
import { FAKE_DOOR_STORAGE_KEY } from '../../src/registry/fakeDoors';

describe('LucidTask v2.1 Foundation, Fake Door (H4) & UI Governance Sanity Suite', () => {
  beforeEach(() => {
    window.localStorage.removeItem(FAKE_DOOR_STORAGE_KEY);
    telemetryBus.clear();
  });

  it('renders a clean console header without decorative telemetry badges (Tier 1 Law #1)', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toHaveTextContent(/LUCIDTASK/i);
    expect(screen.queryByText(/TELEMETRY: ACTIVE/i)).not.toBeInTheDocument();
  });

  it('renders strictly the 2 flagship MVP missions plus 5 clickable Fake Door cards (H4)', () => {
    render(<App />);

    const logBtn = screen.getByRole('button', { name: /VÀO BẢNG ĐIỀU PHỐI LOGISTICS/i });
    const qaBtn = screen.getByRole('button', { name: /VÀO TRẠM SĂN LỖI QA & DỮ LIỆU/i });

    expect(logBtn).toBeInTheDocument();
    expect(qaBtn).toBeInTheDocument();
    expect(logBtn).toHaveClass('btn-pill-dark');
    expect(qaBtn).toHaveClass('btn-pill-dark');

    expect(screen.getByText(/Thống kê bình chọn/)).toBeInTheDocument();
    // Click Fake Door card (Marketing) -> tracks localStorage + telemetryBus + opens invite modal
    fireEvent.click(screen.getByTestId('fake-door-FD_MARKETING'));
    expect(screen.getByRole('dialog', { name: /Marketing & Sự kiện/i })).toBeInTheDocument();

    const stored = JSON.parse(window.localStorage.getItem(FAKE_DOOR_STORAGE_KEY) || '{}');
    expect(stored.FD_MARKETING).toBe(1);

    const events = telemetryBus.getEventsByType('fake_door_clicked');
    expect(events.length).toBe(1);
    expect(events[0].payload.industry_code).toBe('FD_MARKETING');
    expect(events[0].payload.total_clicks_for_industry).toBe(1);

    // Direct jump into Logistics mission from modal
    fireEvent.click(screen.getByRole('button', { name: /Thử ca trực Logistics Chuỗi Lạnh/i }));
    expect(screen.getByText(/Điều Phối Chuỗi Cung Ứng Lạnh/i)).toBeInTheDocument();
  });

  it('opens and closes RulebookPopover on click and Escape key (Tier 1 Law #2)', () => {
    render(
      <RulebookPopover
        title="Sổ tay kiểm tra"
        contextSummary="Bối cảnh tóm tắt"
        rules={[
          { code: 'R1', title: 'Quy tắc 1', detail: 'Nội dung quy tắc 1' },
        ]}
      />
    );

    const trigger = screen.getByRole('button', { name: /Sổ tay 3 quy tắc/i });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: /Sổ tay kiểm tra/i })).toBeInTheDocument();
    expect(screen.getByText(/Nội dung quy tắc 1/i)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
