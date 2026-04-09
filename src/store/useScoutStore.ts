import { create } from "zustand";
import { Scout, Groups, GroupName } from "../types";
import { pickGroupFor } from "../lib/assign";

interface ScoutState {
  assignments: Groups;
  lastAssigned: { scout: Scout; group: GroupName } | null;
  ritualTick: number;
  summonScout: (name: string, grade: string) => void;
  reset: () => void;
}

const emptyGroups = (): Groups => ({ wolf: [], falcon: [], whale: [] });

export const useScoutStore = create<ScoutState>()((set, get) => ({
  assignments: emptyGroups(),
  lastAssigned: null,
  ritualTick: 0,

  summonScout: (name, grade) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const scout: Scout = {
      id: crypto.randomUUID(),
      name: trimmed,
      grade: grade.trim() || "—",
    };
    const { assignments, ritualTick } = get();
    const group = pickGroupFor(scout, assignments);
    const next: Groups = {
      wolf: [...assignments.wolf],
      falcon: [...assignments.falcon],
      whale: [...assignments.whale],
    };
    next[group].push(scout);
    set({
      assignments: next,
      lastAssigned: { scout, group },
      ritualTick: ritualTick + 1,
    });
  },

  reset: () =>
    set({
      assignments: emptyGroups(),
      lastAssigned: null,
      ritualTick: 0,
    }),
}));
