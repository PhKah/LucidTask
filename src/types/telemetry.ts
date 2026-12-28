import { Activity } from './program';
import { MissionId } from './mission';

export type ActivityInterest = 'EXCITED' | 'UNSURE' | 'NOT_NOW';

export type TelemetryEventType =
  | 'mission_started'
  | 'allocation_updated'
  | 'data_cell_flagged'
  | 'flow_node_flagged'
  | 'tab_switched'
  | 'ai_advice_viewed'
  | 'plan_note_updated'
  | 'stress_spike_entered'
  | 'rapid_click'
  | 'mission_submitted'
  | 'fake_door_clicked'
  | 'interest_reflected';

export interface TelemetryPayloadMap {
  mission_started: { mission_id: MissionId; time_limit_sec: number };
  allocation_updated: { lot_id: string; resource_id: string; tons: number };
  data_cell_flagged: { order_id: string; defect_category: string | null };
  flow_node_flagged: { node_id: string; reason_id: string | null };
  tab_switched: { from_tab: string; to_tab: string };
  ai_advice_viewed: { mission_id: MissionId };
  plan_note_updated: { char_count: number };
  stress_spike_entered: { remaining_sec: number };
  rapid_click: { click_rate_per_sec: number; area: string };
  mission_submitted: { mission_id: MissionId; elapsed_sec: number; score: number | null; aiViewed: boolean; comparison?: string; completed: number; available: number };
  fake_door_clicked: {
    industry_code: string;
    industry_name: string;
    total_clicks_for_industry: number;
  };
  interest_reflected: {
    mission_id: MissionId;
    activity: Activity;
    feeling: ActivityInterest | null;
  };
}

export interface TelemetryEvent<K extends TelemetryEventType = TelemetryEventType> {
  event_id: string;
  event_name: K;
  timestamp_ms: number;
  payload: TelemetryPayloadMap[K];
}
