import { Activity, EducationalProgram } from './program';
import { MissionId } from './mission';
import { ActivityInterest } from './telemetry';

export type TaskWorkflowState = 'IDLE' | 'MISSION_BRIEFING' | 'MISSION_ACTIVE'
  | 'MISSION_DEBRIEF' | 'BLIND_MATCHING' | 'REVEALED_REPORT';

export type Answers = Partial<Record<Activity, ActivityInterest>>;
export interface Observation {
  activity: Activity;
  fact: string;
  level: 'strong' | 'partial' | 'practice' | 'unknown';
}

export interface Experience {
  id: MissionId;
  score: number;
  evidence: string[];
  advice: string;
  answers: Answers;
  observations: Observation[];
}

export interface CompetencyProfile {
  experiences: Experience[];
  total: number;
  average: number | null;
  riasec: Partial<Record<'R' | 'I' | 'A' | 'S' | 'E' | 'C', Activity[]>>;
}

export interface ProgramMatchResult {
  program: EducationalProgram;
  reason: string;
  rank: number;
  group: string;
}
