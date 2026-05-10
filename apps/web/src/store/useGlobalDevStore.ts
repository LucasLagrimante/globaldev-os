import { create } from 'zustand';
import {
  type ActivityLog,
  type EvidenceItem,
  type LinkedInAction,
  type LinkedInActionStatus,
  type LinkedInSnapshot,
  type Profile,
  type WeeklyCheckpoint
} from '@globaldev-os/core';
import {
  createActivity,
  createEvidence,
  createLinkedInAction,
  createLinkedInSnapshot,
  createWeeklyCheckpoint,
  deleteActivity,
  loadAppData,
  updateLinkedInActionStatus,
  updateLinkedInChecklist,
  updateProfile,
  type NewActivityInput,
  type NewCheckpointInput,
  type NewEvidenceInput,
  type NewLinkedInActionInput,
  type NewLinkedInSnapshotInput
} from '../db/queries/appData';

interface GlobalDevState {
  profile: Profile | null;
  activities: ActivityLog[];
  weeklyCheckpoints: WeeklyCheckpoint[];
  linkedinSnapshots: LinkedInSnapshot[];
  linkedinActions: LinkedInAction[];
  evidenceItems: EvidenceItem[];
  linkedinChecklist: Record<string, boolean>;
  isLoading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  saveProfile: (input: Partial<Pick<Profile, 'name' | 'targetRole' | 'targetMarket' | 'targetLanguageLevel'>>) => Promise<void>;
  addActivity: (input: NewActivityInput) => Promise<void>;
  removeActivity: (id: string) => Promise<void>;
  addWeeklyCheckpoint: (input: NewCheckpointInput) => Promise<void>;
  addLinkedInSnapshot: (input: NewLinkedInSnapshotInput) => Promise<void>;
  addLinkedInAction: (input: NewLinkedInActionInput) => Promise<void>;
  setLinkedInActionStatus: (id: string, status: LinkedInActionStatus) => Promise<void>;
  addEvidence: (input: NewEvidenceInput) => Promise<void>;
  setLinkedInChecklistItem: (item: string, completed: boolean) => Promise<void>;
}

export const useGlobalDevStore = create<GlobalDevState>((set, get) => ({
  profile: null,
  activities: [],
  weeklyCheckpoints: [],
  linkedinSnapshots: [],
  linkedinActions: [],
  evidenceItems: [],
  linkedinChecklist: {},
  isLoading: true,
  error: null,
  initialize: async () => {
    await withLoading(set, async () => {
      const data = await loadAppData();
      set({ ...data, error: null });
    });
  },
  refresh: async () => {
    const data = await loadAppData();
    set({ ...data, error: null });
  },
  saveProfile: async (input) => {
    const profile = await updateProfile(input);
    set({ profile });
  },
  addActivity: async (input) => {
    const activity = await createActivity(input);
    set((state) => ({ activities: [activity, ...state.activities] }));
  },
  removeActivity: async (id) => {
    await deleteActivity(id);
    set((state) => ({ activities: state.activities.filter((activity) => activity.id !== id) }));
  },
  addWeeklyCheckpoint: async (input) => {
    const checkpoint = await createWeeklyCheckpoint(input);
    set((state) => ({ weeklyCheckpoints: [checkpoint, ...state.weeklyCheckpoints] }));
  },
  addLinkedInSnapshot: async (input) => {
    const snapshot = await createLinkedInSnapshot(input);
    set((state) => ({ linkedinSnapshots: [snapshot, ...state.linkedinSnapshots] }));
  },
  addLinkedInAction: async (input) => {
    const action = await createLinkedInAction(input);
    set((state) => ({ linkedinActions: [action, ...state.linkedinActions] }));
  },
  setLinkedInActionStatus: async (id, status) => {
    const updatedAction = await updateLinkedInActionStatus(id, status);
    set((state) => ({
      linkedinActions: state.linkedinActions.map((action) => (action.id === id ? updatedAction : action))
    }));
  },
  addEvidence: async (input) => {
    const evidence = await createEvidence(input);
    set((state) => ({ evidenceItems: [evidence, ...state.evidenceItems] }));
  },
  setLinkedInChecklistItem: async (item, completed) => {
    const current = get().linkedinChecklist;
    const next = await updateLinkedInChecklist({ ...current, [item]: completed });
    set({ linkedinChecklist: next });
  }
}));

async function withLoading(
  set: (state: Partial<GlobalDevState>) => void,
  callback: () => Promise<void>
): Promise<void> {
  set({ isLoading: true, error: null });

  try {
    await callback();
  } catch (error) {
    set({ error: error instanceof Error ? error.message : 'Unexpected local database error.' });
  } finally {
    set({ isLoading: false });
  }
}
