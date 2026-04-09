export type GroupName = "wolf" | "falcon" | "whale";

export interface Scout {
  id: string;
  name: string;
  grade: string;
}

export type Groups = Record<GroupName, Scout[]>;

export const GROUP_NAMES: GroupName[] = ["wolf", "falcon", "whale"];

export const GROUP_LABELS: Record<GroupName, string> = {
  wolf: "الذئب",
  falcon: "الصقر",
  whale: "الحوت",
};

export const GROUP_EMOJI: Record<GroupName, string> = {
  wolf: "🐺",
  falcon: "🦅",
  whale: "🐋",
};
