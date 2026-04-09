import { motion } from "framer-motion";
import { ScoutForm } from "./components/ScoutForm";
import { ForestSpirit } from "./components/ForestSpirit";
import { GroupCharacters } from "./components/GroupCharacters";

export default function App() {
  return (
    <>
      {/* Fullscreen spirit & lights */}
      <ForestSpirit />

      {/* Three group characters standing beside the spirit */}
      <GroupCharacters />

      {/* UI overlay */}
      <div className="relative z-10 min-h-screen flex flex-col pointer-events-none">
        {/* Logo */}
        <motion.img
          src="/logo-transparent.png"
          alt="Scouts Troop 8"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute top-4 left-4 w-20 h-20 md:w-24 md:h-24 object-contain pointer-events-auto"
          style={{ filter: "drop-shadow(0 0 18px rgba(212,160,23,0.65))" }}
        />

        {/* Header */}
        <header className="text-center pt-6 pb-4 pointer-events-none">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-gold-light drop-shadow-[0_0_25px_rgba(212,160,23,0.7)]"
          >
            روح الغابة
          </motion.h1>
        </header>

        {/* Bottom action area — sits above the character strip */}
        <div className="mt-auto pb-44 md:pb-52 px-4 flex flex-col items-center gap-4 pointer-events-auto">
          <ScoutForm />
        </div>
      </div>
    </>
  );
}
