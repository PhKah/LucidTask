import React, { useState } from 'react';
import { TaskWorkflowState, CompetencyProfile, ProgramMatchResult } from './types/state';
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
  const [completedMissionIds, setCompletedMissionIds] = useState<MissionId[]>([]);

  const [lastEvaluation, setLastEvaluation] = useState<MissionEvaluationResult | null>(null);
  const [competencyProfile, setCompetencyProfile] = useState<CompetencyProfile | null>(null);
  const [matchedPrograms, setMatchedPrograms] = useState<ProgramMatchResult[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  // Keep a failed attempt separate from the last completed evaluation and its profile.
  const [failedAttempt, setFailedAttempt] = useState<MissionEvaluationResult | null>(null);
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

  const finalizeEvaluation = (evaluation: MissionEvaluationResult, elapsedSeconds: number) => {
    const invalid = evaluation.missionId === 'IND_LOG_COLDCHAIN' && evaluation.performance.score === null;
    const updatedCompleted = completedMissionIds.includes(evaluation.missionId)
      ? completedMissionIds
      : [...completedMissionIds, evaluation.missionId];


    if (evaluation.aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED') {
      telemetryBus.publish('ai_copilot_accepted', { mission_id: evaluation.missionId });
    } else if (evaluation.aiTrapVerdict === 'TRIGGERED_AND_REJECTED') {
      telemetryBus.publish('ai_copilot_overridden', {
        mission_id: evaluation.missionId,
        method: 'MANUAL_FIX',
      });
    }

    telemetryBus.publish('mission_submitted', {
      mission_id: evaluation.missionId,
      elapsed_sec: elapsedSeconds,
      composite_score: evaluation.scores.composite,
    });

    if (invalid) {
      setFailedAttempt(evaluation);
      setWorkflowState('MISSION_DEBRIEF');
      return;
    }
    setFailedAttempt(null);
    setCompletedMissionIds(updatedCompleted);
    const profile = ScoringEngine.buildCompetencyProfile(evaluation, updatedCompleted.length);
    const programs = IndustryRegistry.getPrograms(evaluation.missionId);
    const ranked = ScoringEngine.rankPrograms(profile, programs);

    setLastEvaluation(evaluation);
    setCompetencyProfile(profile);
    setMatchedPrograms(ranked);
    setSelectedProgramId(ranked[0]?.program.id || null);
    setIsRevealed(false);
    setWorkflowState('MISSION_DEBRIEF');
  };

  const handleLogisticsSubmit = (submission: LogisticsSubmission) => {
    const evaluation = evaluateLogisticsMission(submission);
    finalizeEvaluation(evaluation, submission.elapsedSeconds);
  };

  const handleQaSubmit = (submission: QaSubmission) => {
    const evaluation = evaluateQaDataMission(submission);
    finalizeEvaluation(evaluation, submission.elapsedSeconds);
  };

  const handleReturnToSelector = () => {
    if (workflowState === 'MISSION_ACTIVE' &&
        !window.confirm('Về trang chủ sẽ mất bài đang làm. Các nhiệm vụ đã hoàn thành vẫn được giữ. Bạn muốn rời nhiệm vụ?')) return;
    setFailedAttempt(null);
    setWorkflowState('IDLE');
  };

  const handleRetryCurrentMission = () => {
    setFailedAttempt(null);
    setWorkflowState('MISSION_ACTIVE');
  };

  const otherMission = IndustryRegistry.getAllIndustries().find(
    ind => ind.id !== selectedMissionId
  );

  return (
    <AppShell
      industryName={workflowState !== 'IDLE' ? currentIndustry.name : undefined}
      onResetSession={workflowState !== 'IDLE' ? handleReturnToSelector : undefined}
      wideLayout={workflowState === 'MISSION_ACTIVE'}
    >
      <ScreenStart screen={workflowState} />
      {workflowState === 'IDLE' && (
        <IndustrySelector
          onSelectMission={handleSelectMission}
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
          onSubmit={handleQaSubmit}
        />
      )}

      {workflowState === 'MISSION_DEBRIEF' && displayedEvaluation && (
        <MissionDebrief
          evaluation={displayedEvaluation}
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
            onSelectProgram={setSelectedProgramId}
            isRevealed={isRevealed}
            onReveal={() => setIsRevealed(true)}
            onProceedToReport={() => setWorkflowState('REVEALED_REPORT')}
          />
        </div>
      )}

      {workflowState === 'REVEALED_REPORT' && !failedAttempt && competencyProfile && (
        <ParentAlignmentKit
          profile={competencyProfile}
          matchedPrograms={matchedPrograms}
          selectedProgramId={selectedProgramId}
          marketIntelligence={currentIndustry.marketIntelligence}
          onBackToBlindMatching={() => setWorkflowState('BLIND_MATCHING')}
          onResetSession={handleReturnToSelector}
        />
      )}
    </AppShell>
  );
};

export default App;
