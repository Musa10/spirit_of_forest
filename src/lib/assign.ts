import { Scout, Groups, GroupName, GROUP_NAMES } from "../types";

/**
 * Pick the best single group for one scout, given the current partial
 * assignments. Priority: lowest total count → lowest same-grade count →
 * random tie-break. No upfront capacity since scouts arrive one at a time.
 */
export function pickGroupFor(scout: Scout, current: Groups): GroupName {
  let candidates: GroupName[] = GROUP_NAMES.slice();

  const minTotal = Math.min(...candidates.map((g) => current[g].length));
  candidates = candidates.filter((g) => current[g].length === minTotal);

  const gradeCount = (g: GroupName) =>
    current[g].filter((s) => s.grade === scout.grade).length;
  const minGrade = Math.min(...candidates.map(gradeCount));
  candidates = candidates.filter((g) => gradeCount(g) === minGrade);

  return candidates[Math.floor(Math.random() * candidates.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Distribute scouts evenly across the three groups, balancing both
 * total group size and per-grade representation, with controlled randomness.
 */
export function assignScouts(scouts: Scout[]): Groups {
  const groups: Groups = { wolf: [], falcon: [], whale: [] };
  if (scouts.length === 0) return groups;

  const capacity = Math.ceil(scouts.length / 3);
  const gradeCounts: Record<GroupName, Record<string, number>> = {
    wolf: {},
    falcon: {},
    whale: {},
  };

  // Group by grade so we place largest grade-cohorts first (easier to balance).
  const byGrade = new Map<string, Scout[]>();
  for (const s of scouts) {
    if (!byGrade.has(s.grade)) byGrade.set(s.grade, []);
    byGrade.get(s.grade)!.push(s);
  }

  const gradeBuckets = Array.from(byGrade.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .map(([grade, list]) => ({ grade, list: shuffle(list) }));

  for (const { grade, list } of gradeBuckets) {
    for (const scout of list) {
      // Eligible groups: not at capacity.
      let candidates: GroupName[] = GROUP_NAMES.filter(
        (g) => groups[g].length < capacity
      );
      if (candidates.length === 0) candidates = GROUP_NAMES.slice();

      // Prefer the lowest total count.
      const minTotal = Math.min(...candidates.map((g) => groups[g].length));
      candidates = candidates.filter((g) => groups[g].length === minTotal);

      // Among those, prefer the lowest count for this grade.
      const minGrade = Math.min(
        ...candidates.map((g) => gradeCounts[g][grade] ?? 0)
      );
      candidates = candidates.filter(
        (g) => (gradeCounts[g][grade] ?? 0) === minGrade
      );

      // Random tie-break.
      const chosen = pickRandom(candidates);
      groups[chosen].push(scout);
      gradeCounts[chosen][grade] = (gradeCounts[chosen][grade] ?? 0) + 1;
    }
  }

  return groups;
}
