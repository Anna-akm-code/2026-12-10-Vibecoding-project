import { useSyncExternalStore } from "react";
import { z } from "zod";
import type { BusinessProfile, CustomerUnderstanding } from "@/types/business";
import type { Opportunity, OpportunityDecision } from "@/types/opportunity";
import type { SearchStrategy } from "@/types/search";
import { customerUnderstandingSchema, opportunitySchema, searchStrategySchema, type OnboardingValues } from "@/utils/validation";
import { STORAGE_KEYS, clearAllRecords, readRecord, writeRecord, removeRecord } from "./storageService";

export interface OnboardingDraft {
  values: OnboardingValues;
  step: number;
  savedAt: string;
}

export interface Preferences {
  workspaceName: string;
  density: "comfortable" | "compact";
  theme: "light" | "dark" | "system";
  dailyDigest: boolean;
  weeklySummary: boolean;
}

export interface WorkspaceState {
  hydrated: boolean;
  draft: OnboardingDraft | null;
  profile: BusinessProfile | null;
  understanding: CustomerUnderstanding | null;
  strategy: SearchStrategy | null;
  opportunities: Opportunity[] | null;
  decisions: Record<string, OpportunityDecision>;
  lastSearchAt: string | null;
  profileChangedSinceSearch: boolean;
  preferences: Preferences;
}

export const DEFAULT_PREFERENCES: Preferences = {
  workspaceName: "Demo workspace",
  density: "comfortable",
  theme: "light",
  dailyDigest: false,
  weeklySummary: false,
};

const initial: WorkspaceState = {
  hydrated: false,
  draft: null,
  profile: null,
  understanding: null,
  strategy: null,
  opportunities: null,
  decisions: {},
  lastSearchAt: null,
  profileChangedSinceSearch: false,
  preferences: DEFAULT_PREFERENCES,
};

let state: WorkspaceState = initial;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function set(patch: Partial<WorkspaceState>) {
  state = { ...state, ...patch };
  emit();
}

const decisionSchema = z.record(
  z.string(),
  z.object({
    status: z.enum(["new", "reviewing", "saved", "acted", "dismissed"]),
    notes: z.string().optional(),
    outcome: z.string().optional(),
    feedback: z.enum(["relevant", "not-relevant"]).optional(),
    feedbackReason: z.string().optional(),
    draft: z.string().optional(),
    updatedAt: z.string(),
    savedAt: z.string().optional(),
  }),
);

const profileSchema = z.object({ id: z.string(), offerName: z.string(), offerDescription: z.string() }).passthrough();
const draftSchema = z.object({ values: z.object({}).passthrough(), step: z.number(), savedAt: z.string() });
const prefsSchema = z.object({ workspaceName: z.string(), density: z.enum(["comfortable", "compact"]), theme: z.enum(["light", "dark", "system"]) }).passthrough();
const lastSearchSchema = z.object({ at: z.string().nullable(), profileChanged: z.boolean() });

export function hydrateWorkspace() {
  if (state.hydrated || typeof window === "undefined") return;
  const last = readRecord<{ at: string | null; profileChanged: boolean }>(STORAGE_KEYS.lastSearch, lastSearchSchema);
  state = {
    hydrated: true,
    draft: readRecord<OnboardingDraft>(STORAGE_KEYS.draft, draftSchema),
    profile: readRecord<BusinessProfile>(STORAGE_KEYS.profile, profileSchema),
    understanding: readRecord<CustomerUnderstanding>(STORAGE_KEYS.understanding, customerUnderstandingSchema),
    strategy: readRecord<SearchStrategy>(STORAGE_KEYS.strategy, searchStrategySchema),
    opportunities: readRecord<Opportunity[]>(STORAGE_KEYS.opportunities, opportunitySchema.array()),
    decisions: readRecord<Record<string, OpportunityDecision>>(STORAGE_KEYS.saved, decisionSchema) ?? {},
    lastSearchAt: last?.at ?? null,
    profileChangedSinceSearch: last?.profileChanged ?? false,
    preferences: { ...DEFAULT_PREFERENCES, ...(readRecord<Partial<Preferences>>(STORAGE_KEYS.preferences, prefsSchema) ?? {}) },
  };
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useWorkspace(): WorkspaceState {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}

export function getWorkspace(): WorkspaceState {
  return state;
}

/* ---------- Actions ---------- */

export const workspace = {
  saveDraft(values: OnboardingValues, step: number): boolean {
    const draft: OnboardingDraft = { values, step, savedAt: new Date().toISOString() };
    set({ draft });
    return writeRecord(STORAGE_KEYS.draft, draft);
  },

  saveProfile(profile: BusinessProfile) {
    const changed = state.opportunities !== null && state.opportunities.length > 0;
    set({ profile, profileChangedSinceSearch: changed });
    writeRecord(STORAGE_KEYS.profile, profile);
    writeRecord(STORAGE_KEYS.lastSearch, { at: state.lastSearchAt, profileChanged: changed });
  },

  saveUnderstanding(understanding: CustomerUnderstanding) {
    set({ understanding });
    writeRecord(STORAGE_KEYS.understanding, understanding);
  },

  saveStrategy(strategy: SearchStrategy) {
    set({ strategy });
    writeRecord(STORAGE_KEYS.strategy, strategy);
  },

  saveOpportunities(opportunities: Opportunity[]) {
    const at = new Date().toISOString();
    set({ opportunities, lastSearchAt: at, profileChangedSinceSearch: false });
    writeRecord(STORAGE_KEYS.opportunities, opportunities);
    writeRecord(STORAGE_KEYS.lastSearch, { at, profileChanged: false });
  },

  updateDecision(id: string, patch: Partial<Omit<OpportunityDecision, "updatedAt">>) {
    const prev = state.decisions[id];
    const now = new Date().toISOString();
    const next: OpportunityDecision = {
      status: prev?.status ?? "new",
      ...prev,
      ...patch,
      updatedAt: now,
    };
    if (patch.status === "saved" && !prev?.savedAt) next.savedAt = now;
    const decisions = { ...state.decisions, [id]: next };
    set({ decisions });
    return writeRecord(STORAGE_KEYS.saved, decisions);
  },

  removeDecision(id: string) {
    const { [id]: _removed, ...rest } = state.decisions;
    set({ decisions: rest });
    writeRecord(STORAGE_KEYS.saved, rest);
  },

  setPreferences(patch: Partial<Preferences>) {
    const preferences = { ...state.preferences, ...patch };
    set({ preferences });
    writeRecord(STORAGE_KEYS.preferences, preferences);
  },

  resetResults() {
    set({ opportunities: null, decisions: {}, lastSearchAt: null });
    removeRecord(STORAGE_KEYS.opportunities);
    removeRecord(STORAGE_KEYS.saved);
    removeRecord(STORAGE_KEYS.lastSearch);
  },

  clearAll() {
    clearAllRecords();
    state = { ...initial, hydrated: true };
    emit();
  },
};

/** Applies the user's stored decision on top of agent output. */
export function withDecision(o: Opportunity, decisions: Record<string, OpportunityDecision>): Opportunity & { decision?: OpportunityDecision } {
  const d = decisions[o.id];
  if (!d) return o;
  const merged: Opportunity & { decision?: OpportunityDecision } = { ...o, status: d.status, decision: d };
  if (d.feedback) merged.feedback = d.feedback;
  return merged;
}
