/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, Menu, X } from "lucide-react";
import { cn } from "./utils";
import { DriverStanding } from "./types";
import StandingsTab from "./components/StandingsTab";
import ScheduleTab from "./components/ScheduleTab";
import LiveRaceTab from "./components/LiveRaceTab";
import DriverModal from "./components/DriverModal";

type Tab = "live" | "standings" | "schedule";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("standings");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Estado do modal elevado para cá, FORA do AnimatePresence
  const [selectedDriver, setSelectedDriver] = useState<DriverStanding | null>(null);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#e10600] selection:text-white flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/3/33/F1.svg"
                alt="F1 Logo"
                className="h-6 md:h-8"
              />
            </div>
            <div className="h-4 w-px bg-white/20 hidden sm:block"></div>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-80 hidden sm:block">
              Paddock Hub
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-2">
            <NavButton active={activeTab === "live"}      onClick={() => setActiveTab("live")}      label="Live Center" />
            <NavButton active={activeTab === "standings"} onClick={() => setActiveTab("standings")} label="Standings"   />
            <NavButton active={activeTab === "schedule"}  onClick={() => setActiveTab("schedule")}  label="Schedule"   />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:block text-[10px] font-mono opacity-50 uppercase tracking-widest leading-none">
              Official Data
            </div>
            <button
              className="md:hidden text-white/70 hover:text-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden bg-[#0a0a0a] border-b border-white/10 px-4 py-6 flex flex-col gap-2"
            >
              <MobileNavButton active={activeTab === "live"}      onClick={() => { setActiveTab("live");      setIsMenuOpen(false); }} label="Live Race"  />
              <MobileNavButton active={activeTab === "standings"} onClick={() => { setActiveTab("standings"); setIsMenuOpen(false); }} label="Standings" />
              <MobileNavButton active={activeTab === "schedule"}  onClick={() => { setActiveTab("schedule");  setIsMenuOpen(false); }} label="Schedule"  />
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content — AnimatePresence só troca de aba, nunca mexe no modal */}
      <main className="pt-24 pb-12 px-6 flex-1 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === "live"      && <LiveRaceTab />}
            {activeTab === "standings" && <StandingsTab onSelectDriver={setSelectedDriver} />}
            {activeTab === "schedule"  && <ScheduleTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="h-12 bg-black border-t border-white/5 flex items-center px-8 justify-between text-[10px] uppercase tracking-[0.2em] font-medium opacity-40">
        <div className="flex gap-8">
          <span>Global Broadcast Active</span>
          <span className="hidden sm:inline">Telemetry Synchronized</span>
        </div>
        <div className="hidden sm:block">F1 Paddock Hub &copy; 2026</div>
      </footer>

      {/* Modal FORA do AnimatePresence das abas — nunca vai ser desmontado por troca de aba */}
      <DriverModal
        standing={selectedDriver}
        onClose={() => setSelectedDriver(null)}
      />
    </div>
  );
}

function NavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-6 py-2 transition-all duration-200 border-b-2 font-bold text-[11px] uppercase tracking-[0.2em]",
        active ? "border-[#e10600] text-white" : "border-transparent text-white/40 hover:text-white"
      )}
    >
      {label}
    </button>
  );
}

function MobileNavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left py-4 px-6 flex justify-between items-center transition-colors",
        active ? "bg-white/5 text-[#e10600]" : "text-white/40"
      )}
    >
      <span className="font-bold uppercase tracking-widest text-xs">{label}</span>
      <ChevronRight size={14} className={active ? "text-[#e10600]" : "text-white/10"} />
    </button>
  );
}
