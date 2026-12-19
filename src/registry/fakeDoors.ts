/**
 * Fake Door Industry Registry for Hypothesis H4 (Measuring Expansion Demand via Real Clicks)
 * Reference: docs/validation/Validation_Plan.md (v2.1) & docs/sprints/sprint_7_v2_1_ux_upgrade.md (ISS-02)
 */

export interface FakeDoorIndustry {
  code: string;
  name: string;
  riasecTag: string;
  frictionPreview: string;
}

export const FAKE_DOOR_STORAGE_KEY = 'lucidtask_fake_door_counts_v1';

export const FAKE_DOOR_INDUSTRIES: FakeDoorIndustry[] = [
  {
    code: 'FD_ACCOUNTING',
    name: 'Kế toán – Tài chính',
    riasecTag: 'C',
    frictionPreview: 'Soi chứng từ, bắt lệch thuế & cân đối dòng tiền',
  },
  {
    code: 'FD_MARKETING',
    name: 'Marketing & Sự kiện',
    riasecTag: 'E / A',
    frictionPreview: 'Xoay xở ngân sách ít trước khủng hoảng phút chót',
  },
  {
    code: 'FD_LAW',
    name: 'Luật Kinh tế',
    riasecTag: 'E / C',
    frictionPreview: 'Bắt bẫy câu chữ hợp đồng & bảo vệ quyền lợi đàm phán',
  },
  {
    code: 'FD_DESIGN',
    name: 'Thiết kế Đồ họa & UI/UX',
    riasecTag: 'A / I',
    frictionPreview: 'Cân bằng thẩm mỹ, trải nghiệm người dùng & sửa gấp từ khách',
  },
  {
    code: 'FD_HEALTH',
    name: 'Y Dược & Điều dưỡng',
    riasecTag: 'S / I',
    frictionPreview: 'Phân luồng ưu tiên cấp cứu dưới áp lực thời gian thực',
  },
];

export function getFakeDoorCounts(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(FAKE_DOOR_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function recordFakeDoorClick(code: string): Record<string, number> {
  const current = getFakeDoorCounts();
  const next = {
    ...current,
    [code]: (Number(current[code]) || 0) + 1,
  };
  try {
    window.localStorage.setItem(FAKE_DOOR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / private mode errors
  }
  return next;
}

export function resetFakeDoorCounts(): Record<string, number> {
  try {
    window.localStorage.removeItem(FAKE_DOOR_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return {};
}
