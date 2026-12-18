import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import RulebookPopover from '../../src/components/missions/RulebookPopover';

describe('LucidTask v2.1 Foundation & UI Governance Sanity Suite', () => {
  it('renders a clean console header without decorative telemetry badges (Tier 1 Law #1)', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toHaveTextContent(/LUCIDTASK/i);
    expect(screen.queryByText(/TELEMETRY: ACTIVE/i)).not.toBeInTheDocument();
  });

  it('renders strictly the 2 flagship MVP missions: Logistics Cold-Chain and QA / Data Cleaning', () => {
    render(<App />);

    const logBtn = screen.getByRole('button', { name: /VÀO BẢNG ĐIỀU PHỐI LOGISTICS/i });
    const qaBtn = screen.getByRole('button', { name: /VÀO TRẠM SĂN LỖI QA & DỮ LIỆU/i });

    expect(logBtn).toBeInTheDocument();
    expect(qaBtn).toBeInTheDocument();
    expect(logBtn).toHaveClass('btn-pill-dark');
    expect(qaBtn).toHaveClass('btn-pill-dark');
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
