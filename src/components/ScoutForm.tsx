import { useState } from "react";
import { motion } from "framer-motion";
import { useScoutStore } from "../store/useScoutStore";

const GRADES = ["السابع", "الثامن", "التاسع"];

export function ScoutForm() {
  const summonScout = useScoutStore((s) => s.summonScout);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(GRADES[0]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    summonScout(name, grade);
    setName("");
    setGrade(GRADES[0]);
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 items-center bg-forest-night/60 backdrop-blur-md rounded-3xl shadow-gold p-5 border border-gold/30"
    >
      <div className="flex flex-wrap gap-3 items-center justify-center">
        <input
          type="text"
          placeholder="اسم الكشاف"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-2xl bg-forest-night/70 border border-gold/30 text-gold-pale placeholder-gold/40 px-5 py-3 text-lg focus:outline-none focus:border-gold-light w-64"
        />
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="rounded-2xl bg-forest-night/70 border border-gold/30 text-gold-pale px-5 py-3 text-lg focus:outline-none focus:border-gold-light cursor-pointer"
        >
          {GRADES.map((g) => (
            <option key={g} value={g} className="bg-forest-night text-gold-pale">
              الصف {g}
            </option>
          ))}
        </select>
      </div>
      <motion.button
        type="submit"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        disabled={!name.trim()}
        className="bg-gradient-to-b from-gold-light to-gold-dark text-forest-night text-xl font-black px-8 py-3 rounded-3xl shadow-gold border border-gold-pale disabled:opacity-30 disabled:cursor-not-allowed"
      >
        ✦ استدع روح الغابة ✦
      </motion.button>
    </form>
  );
}
