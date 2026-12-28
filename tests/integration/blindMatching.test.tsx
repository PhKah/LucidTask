import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BlindMatchingCards from '../../src/components/BlindMatchingCards';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { CompetencyProfile } from '../../src/types/state';

describe('Blind Matching Invariant & Reveal Suite (IT-BLIND-01 & IT-REVEAL-01)', () => {
  const mockProfile: CompetencyProfile = { experiences: [{ id: 'IND_LOG_COLDCHAIN', score: 76, evidence: ['40 tấn đúng hạn'], advice: 'Chưa xem', answers: {}, observations: [] }], total: 2, average: 76, riasec: {} };
  const rankedPrograms = ScoringEngine.rankPrograms(mockProfile);

  it('verifies INVARIANT: real institution names MUST NOT exist in DOM before reveal (IT-BLIND-01)', () => {
    const { container } = render(
      <BlindMatchingCards
        matchedPrograms={rankedPrograms}
        selectedProgramId={null}
        onSelectProgram={vi.fn()}
        isRevealed={false}
        onReveal={vi.fn()}
        onProceedToReport={vi.fn()}
      />
    );

    expect(screen.getByText(/CHẾ ĐỘ ẨN DANH/i)).toBeInTheDocument();
    expect(screen.getByText(/THẺ ALPHA/i)).toBeInTheDocument();

    const domHtml = container.innerHTML;
    for (const {program} of rankedPrograms) {
      expect(domHtml).not.toContain(program.anonymous_profile.code_name);
      expect(domHtml).not.toContain(program.revealed_profile.institution_name);
    }
    expect(domHtml).not.toContain('Đại học Giao thông Vận tải');
    expect(domHtml).not.toContain('Đại học Ngoại thương');
    expect(domHtml).not.toContain('Đại học Kinh tế Quốc dân');
    expect(domHtml).not.toContain('Đại học Bách Khoa');
    expect(domHtml).not.toContain('Đại học FPT');
    expect(domHtml).not.toContain('RMIT');
    expect(domHtml).not.toContain('Cao Thắng');
    expect(domHtml).not.toContain('Khoa học Tự nhiên');
  });

  it('triggers reveal action and renders real university names after reveal (IT-REVEAL-01)', () => {
    const onReveal = vi.fn();
    const onProceed = vi.fn();

    const { rerender } = render(
      <BlindMatchingCards
        matchedPrograms={rankedPrograms}
        selectedProgramId={rankedPrograms[0].program.id}
        onSelectProgram={vi.fn()}
        isRevealed={false}
        onReveal={onReveal}
        onProceedToReport={onProceed}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /MỞ KHÓA DANH TÍNH CƠ SỞ ĐÀO TẠO/i }));
    expect(onReveal).toHaveBeenCalledTimes(1);

    rerender(
      <BlindMatchingCards
        matchedPrograms={rankedPrograms}
        selectedProgramId={rankedPrograms[0].program.id}
        onSelectProgram={vi.fn()}
        isRevealed={true}
        onReveal={onReveal}
        onProceedToReport={onProceed}
      />
    );

    expect(screen.getByText(/DANH TÍNH ĐÃ MỞ KHÓA/i)).toBeInTheDocument();
    expect(
      screen.getByText(rankedPrograms[0].program.revealed_profile.institution_name)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /TIẾN VÀO BÁO CÁO ĐỒNG THUẬN GIA ĐÌNH/i }));
    expect(onProceed).toHaveBeenCalledTimes(1);
  });
});
