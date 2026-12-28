import React, { useState } from 'react';
import { TaskWorkflowState } from './types/state';
import {
  LogisticsSubmission,
  MissionEvaluationResult,
  MissionId,
  QaSubmission,
} from './types/mission';
import { IndustryRegistry } from './registry/index';
import { evaluateLogisticsMission, evaluateQaDataMission } from './engine/MissionEvaluators';
import { ScoringEngine } from './engine/ScoringEngine';
import { telemetryBus } from './engine/TelemetryBus';

import { CareerSession, emptySession, loadSession, makeRecord, removeSession, saveSession, resetQaGuide } from './storage/careerSessionStorage';
import { resetGuide } from './components/missions/LogisticsGuide';
import AppShell from './components/AppShell';
import IndustrySelector from './components/IndustrySelector';
import MissionBriefing from './components/missions/MissionBriefing';
import LogisticsDispatchBoard from './components/missions/LogisticsDispatchBoard';
import QaDataWorkbench from './components/missions/QaDataWorkbench';
import MissionDebrief from './components/missions/MissionDebrief';
import CompetencyRadar from './components/CompetencyRadar';
import BlindMatchingCards from './components/BlindMatchingCards';
import ParentAlignmentKit from './components/ParentAlignmentKit';

// Run before the guide positions its first highlight in a layout effect.
function ScreenStart({ screen }: { screen: TaskWorkflowState }) {
  React.useLayoutEffect(() => {
    if (window.scrollY || window.scrollX) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [screen]);
  return null;
}

export const App: React.FC = () => {
  const [workflowState, setWorkflowState] = useState<TaskWorkflowState>('IDLE');
  const [selectedMissionId, setSelectedMissionId] = useState<MissionId>('IND_LOG_COLDCHAIN');

  const [lastEvaluation, setLastEvaluation] = useState<MissionEvaluationResult | null>(null);
  const [session, setSession] = useState(loadSession);
  const [qaGuideSeen, setQaGuideSeen] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const confirmation = React.useRef<HTMLDialogElement>(null);
  const { profile: competencyProfile, matched: matchedPrograms, selectedProgramId, isRevealed } = session;
  const closeConfirmation = () => {
    const dialog = confirmation.current!;
    if (dialog.close) dialog.close();
    else dialog.open = false;
  };
  const updateSession = (next: CareerSession) => {
    setSession(next);
    setStorageWarning(!saveSession(next));
  };

  // Keep a failed attempt separate from the last completed evaluation and its profile.
  const [failedAttempt, setFailedAttempt] = useState<MissionEvaluationResult | null>(null);
  const completedMissionIds = competencyProfile?.experiences.map(row => row.id) ?? [];
  const displayedEvaluation = failedAttempt ?? lastEvaluation;
  React.useEffect(() => {
    if (workflowState !== 'MISSION_ACTIVE') return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [workflowState]);

  const currentIndustry = IndustryRegistry.getIndustry(selectedMissionId);

  const handleSelectMission = (missionId: MissionId) => {
    setSelectedMissionId(missionId);
    setFailedAttempt(null);
    setWorkflowState('MISSION_BRIEFING');
  };

  const handleStartMission = () => {
    telemetryBus.publish('mission_started', {
      mission_id: selectedMissionId,
      time_limit_sec: currentIndustry.scenario.durationMinutes * 60,
    });
    setWorkflowState('MISSION_ACTIVE');
  };

  const finalizeEvaluation = (evaluation: MissionEvaluationResult, submission: LogisticsSubmission | QaSubmission) => {
    const invalid = evaluation.performance.score === null;
    const profile = invalid ? competencyProfile : ScoringEngine.buildCompetencyProfile(evaluation, competencyProfile ?? undefined);
    telemetryBus.publish('mission_submitted', {
      mission_id: evaluation.missionId, elapsed_sec: submission.elapsedSeconds,
      score: evaluation.performance.score, aiViewed: evaluation.aiViewed,
      comparison: evaluation.missionId === 'IND_LOG_COLDCHAIN' ? evaluation.performance.aiOutcome : undefined,
      completed: profile?.experiences.length ?? 0, available: IndustryRegistry.getAllIndustries().length,
    });
    if (invalid || !profile) {
      setFailedAttempt(evaluation);
      setWorkflowState('MISSION_DEBRIEF');
      return;
    }
    setFailedAttempt(null);
    const ranked = ScoringEngine.rankPrograms(profile);
    setLastEvaluation(evaluation);
    updateSession({
      records: { ...session.records, [evaluation.missionId]: makeRecord(submission, evaluation.performance.score!) },
      profile, matched: ranked, selectedProgramId: null, isRevealed: false,
    });
    setWorkflowState('MISSION_DEBRIEF');
  };

  const handleLogisticsSubmit = (submission: LogisticsSubmission) => {
    const evaluation = evaluateLogisticsMission(submission);
    finalizeEvaluation(evaluation, submission);
  };

  const handleQaSubmit = (submission: QaSubmission) => {
    const evaluation = evaluateQaDataMission(submission);
    finalizeEvaluation(evaluation, submission);
  };

  const handleReturnToSelector = () => {
    if (workflowState === 'MISSION_ACTIVE' &&
        !window.confirm('Về trang chủ sẽ mất bài đang làm. Các nhiệm vụ đã hoàn thành vẫn được giữ. Bạn muốn rời nhiệm vụ?')) return;
    setFailedAttempt(null);
    setWorkflowState('IDLE');
  };

  const handleRetryCurrentMission = () => {
    setFailedAttempt(null);
    handleStartMission();
  };

  const otherMission = IndustryRegistry.getAllIndustries().find(
    ind => !completedMissionIds.includes(ind.id)
  );

  return (
    <AppShell
      industryName={workflowState.startsWith('MISSION_') ? currentIndustry.name : undefined}
      onResetSession={workflowState !== 'IDLE' ? handleReturnToSelector : undefined}
      wideLayout={workflowState === 'MISSION_ACTIVE'}
    >
      <ScreenStart screen={workflowState} />
      {storageWarning && (
        <p role="status" className="p-2 bg-amber-100">Không thể cập nhật bộ nhớ của tab. Tải lại có thể mất kết quả hoặc hiện dữ liệu cũ. Hãy đóng tab trước khi đổi người dùng.</p>
      )}
      {workflowState === 'IDLE' && (competencyProfile || storageWarning || qaGuideSeen) && (
        <section className="flex flex-wrap items-center justify-between gap-2 mb-4 text-sm">
          <p>Kết quả chỉ lưu tạm trong tab này. Nếu dùng chung thiết bị, hãy bắt đầu phiên mới sau khi trải nghiệm.</p>
          <button className="border-2 border-black p-2 font-bold hover:bg-accent" onClick={() => {
            const dialog = confirmation.current!;
            if (dialog.showModal) dialog.showModal();
            else dialog.open = true;
          }}>Bắt đầu phiên mới</button>
          <dialog ref={confirmation} aria-labelledby="reset-description" className="m-auto p-5 max-w-sm w-11/12 border-2 border-black backdrop:bg-black/50">
            <p id="reset-description">Bắt đầu phiên mới sẽ xóa kết quả nhiệm vụ, sở thích và chương trình đã chọn trong phiên hiện tại. Bạn có muốn tiếp tục không?</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="p-2 border border-black" onClick={() => { closeConfirmation(); }}>Hủy</button>
              <button className="p-2 font-bold bg-black text-white" onClick={() => {
                closeConfirmation();
                setStorageWarning(!removeSession());
                resetGuide();
                resetQaGuide();
                setQaGuideSeen(false);
                telemetryBus.clear();
                setSession(emptySession());
                setLastEvaluation(null);
                setFailedAttempt(null);
                setSelectedMissionId('IND_LOG_COLDCHAIN');
              }}>Bắt đầu phiên mới</button>
            </div>
          </dialog>
        </section>
      )}
      {workflowState === 'IDLE' && (
        <IndustrySelector
          onSelectMission={handleSelectMission}
          onViewProfile={() => setWorkflowState('BLIND_MATCHING')}
          completedMissionIds={completedMissionIds}
        />
      )}

      {workflowState === 'MISSION_BRIEFING' && (
        <MissionBriefing
          scenario={currentIndustry.scenario}
          onStartMission={handleStartMission}
          onBack={handleReturnToSelector}
        />
      )}

      {workflowState === 'MISSION_ACTIVE' && selectedMissionId === 'IND_LOG_COLDCHAIN' && (
        <LogisticsDispatchBoard
          scenario={IndustryRegistry.getLogisticsScenario()}
          onSubmit={handleLogisticsSubmit}
        />
      )}

      {workflowState === 'MISSION_ACTIVE' && selectedMissionId === 'IND_QA_DATA' && (
        <QaDataWorkbench
          scenario={IndustryRegistry.getQaScenario()}
          onGuideSeen={() => setQaGuideSeen(true)}
          onSubmit={handleQaSubmit}
        />
      )}

      {workflowState === 'MISSION_DEBRIEF' && displayedEvaluation && (
        <MissionDebrief
          evaluation={displayedEvaluation}
          progress={{ completed: completedMissionIds.length, total: IndustryRegistry.getAllIndustries().length }}
          onReflect={interest => {
            const profile = ScoringEngine.buildCompetencyProfile(displayedEvaluation, competencyProfile ?? undefined, interest);
            const id = displayedEvaluation.missionId;
            const record = session.records[id];
            if (record && !failedAttempt) updateSession({
              ...session, profile, matched: ScoringEngine.rankPrograms(profile),
              records: { ...session.records, [id]: { ...record, answers: interest } },
            });
          }}
          onProceedToMatching={() => { if (!failedAttempt) setWorkflowState('BLIND_MATCHING'); }}
          onRetryMission={handleRetryCurrentMission}
        />
      )}

      {workflowState === 'BLIND_MATCHING' && !failedAttempt && competencyProfile && (
        <div className="space-y-10 animate-fadeIn">
          <CompetencyRadar
            profile={competencyProfile}
            recommendedNextMission={
              otherMission ? { id: otherMission.id, name: otherMission.name } : null
            }
            onStartRecommendedMission={handleSelectMission}
          />
          <BlindMatchingCards
            matchedPrograms={matchedPrograms}
            selectedProgramId={selectedProgramId}
            onSelectProgram={id => updateSession({ ...session, selectedProgramId: id, isRevealed: false })}
            isRevealed={isRevealed}
            onReveal={() => updateSession({ ...session, isRevealed: true })}
            onProceedToReport={() => setWorkflowState('REVEALED_REPORT')}
          />
        </div>
      )}

      {workflowState === 'REVEALED_REPORT' && !failedAttempt && competencyProfile && (
        <ParentAlignmentKit
          profile={competencyProfile}
          matchedPrograms={matchedPrograms}
          selectedProgramId={selectedProgramId}
          onBackToBlindMatching={() => setWorkflowState('BLIND_MATCHING')}
          onResetSession={handleReturnToSelector}
        />
      )}
    </AppShell>
  );
};

export default App;
