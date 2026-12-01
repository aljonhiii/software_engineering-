/**
 * Machine status type definitions.
 * Represents the state of the physical Shoe Care Station.
 */

/**
 * Machine operational states, in hardware order:
 * preparing (door locked, sensor check) → brushing (soft vertical rollers) →
 * sanitizing (combined Disinfectant + Deodorizer fine mist) →
 * clearance (mist stopped) → drying (fan + heater) → completed (door unlocked).
 */
export type MachineState =
  | 'idle'
  | 'preparing'
  | 'brushing'
  | 'sanitizing'
  | 'disinfecting'
  | 'deodorizing'
  | 'clearance'
  | 'drying'
  | 'completed'
  | 'error';

/** Which hardware lane is running (drives reservoir consumption in telemetry) */
export type ActiveLane = 'S' | 'D' | 'SD' | 'brush' | 'dryer' | null;

/** One stage of a cleaning cycle built from the customer's selections */
export interface CycleStage {
  state: MachineState;
  label: string;
  detail: string;
  durationSeconds: number;
  lane: ActiveLane;
}

/** Machine status reported by ESP32 (or simulated) */
export interface MachineStatus {
  state: MachineState;
  progressPercent: number;
  currentStep: string;
  estimatedTimeRemaining: number; // seconds
  /** Hardware detail for the current stage */
  stageDetail?: string;
  activeLane?: ActiveLane;
  errorMessage?: string;
}

/** Cleaning session tracked by the machine */
export interface CleaningSession {
  sessionId: string;
  startedAt: Date;
  completedAt: Date | null;
  machineStatus: MachineStatus;
}
