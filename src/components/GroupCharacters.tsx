import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useScoutStore } from "../store/useScoutStore";
import { GROUP_LABELS, GroupName } from "../types";

const GROUPS: GroupName[] = ["wolf", "whale", "falcon"];

export function GroupCharacters() {
  const ritualTick = useScoutStore((s) => s.ritualTick);
  const lastAssigned = useScoutStore((s) => s.lastAssigned);
  const [revealing, setRevealing] = useState(false);

  useEffect(() => {
    if (ritualTick === 0) return;
    setRevealing(true);
    const t = setTimeout(() => setRevealing(false), 2600);
    return () => clearTimeout(t);
  }, [ritualTick]);

  const chosen = revealing ? lastAssigned?.group : null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[5] pointer-events-none flex justify-around items-end px-6 md:px-24 pb-2 h-40 md:h-48">
      {GROUPS.map((g) => {
        const isChosen = chosen === g;
        const dimmed = chosen !== null && !isChosen;
        return (
          <motion.div
            key={g}
            className="flex flex-col items-center"
            animate={{
              scale: isChosen ? 1.7 : 1,
              y: isChosen ? -90 : 0,
              opacity: dimmed ? 0.25 : 1,
              filter: isChosen
                ? "drop-shadow(0 0 45px rgba(255,215,102,1)) brightness(1.25)"
                : "drop-shadow(0 0 18px rgba(212,160,23,0.45)) brightness(0.95)",
            }}
            transition={{ type: "spring", stiffness: 180, damping: 18 }}
          >
            <motion.img
              src={`/${g}.jpg`}
              alt={GROUP_LABELS[g]}
              className="h-28 md:h-36 w-auto max-w-[14rem] rounded-2xl border-2 border-gold/60 bg-forest-night/40 object-contain"
              animate={
                isChosen
                  ? { rotate: [0, -4, 4, 0] }
                  : { y: [0, -4, 0] }
              }
              transition={
                isChosen
                  ? { duration: 0.8, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 4, repeat: Infinity, ease: "easeInOut" }
              }
            />
            <motion.div
              animate={{
                opacity: isChosen ? 1 : 0.85,
                scale: isChosen ? 1.1 : 1,
              }}
              className="mt-1 text-sm md:text-base font-black text-gold-light drop-shadow-[0_0_12px_rgba(212,160,23,0.8)]"
            >
              {GROUP_LABELS[g]}
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
