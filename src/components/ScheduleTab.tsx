import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, MapPin, AlarmClock, ChevronRight, ExternalLink, Navigation } from "lucide-react";
import { Race } from "../types";
import { cn, formatRaceDate, getFlagUrl, getCircuitImage } from "../utils";

export default function ScheduleTab() {
  const [races, setRaces] = useState<Race[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRound, setExpandedRound] = useState<string | null>(null);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await axios.get("/api/f1/schedule");
        setRaces(res.data.MRData.RaceTable.Races);
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const today = new Date();
  const nextRaceIndex = races.findIndex(race => new Date(race.date) >= today);

  const toggleExpand = (round: string) => {
    setExpandedRound(expandedRound === round ? null : round);
  };

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">Schedule</h1>
        <p className="text-white/40 text-xs uppercase tracking-widest mt-2 font-bold leading-none">Formula 1 World Championship Calendar</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-16 bg-zinc-900/50 animate-pulse border border-white/5" />
          ))}
        </div>
      ) : (
        <div className="space-y-1 border border-white/5 bg-zinc-900/10 p-1">
          {races.map((race, index) => {
            const isPast = new Date(race.date) < today;
            const isNext = index === nextRaceIndex;
            const isExpanded = expandedRound === race.round;

            return (
              <div key={race.round} className="group relative transition-all duration-300">
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.9 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ delay: index * 0.02 }}
                  onClick={() => toggleExpand(race.round)}
                  className={cn(
                    "grid grid-cols-12 items-center gap-4 py-4 px-6 cursor-pointer transition-all duration-300",
                    isPast ? "bg-black/40" : "bg-zinc-900 hover:bg-zinc-800",
                    isNext && "border-l-2 border-[#e10600] bg-zinc-800 ring-1 ring-inset ring-white/5",
                    !isNext && "border-l-2 border-transparent",
                    isExpanded && "bg-white/5"
                  )}
                >
                  {/* Round Number */}
                  <div className={cn(
                    "col-span-1 text-center border-r border-white/5 pr-4",
                    isPast && "opacity-40"
                  )}>
                    <div className="text-[9px] uppercase font-bold text-white/30 mb-0.5">Rnd</div>
                    <div className="text-2xl font-black italic font-mono leading-none">{race.round.padStart(2, '0')}</div>
                  </div>

                  {/* Event Info */}
                  <div className="col-span-5 md:col-span-6 space-y-1 pl-2">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-4 border border-white/10 overflow-hidden shrink-0">
                        <img 
                          src={getFlagUrl(race.Circuit.Location.country)} 
                          alt={race.Circuit.Location.country}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w80/un.png';
                          }}
                        />
                      </div>
                      <h3 className={cn(
                        "text-sm font-black uppercase tracking-tight italic",
                        isNext ? "text-white" : "text-white/90",
                        isPast && "opacity-40"
                      )}>
                        {race.raceName}
                      </h3>
                      {isNext && (
                        <span className="text-[8px] bg-[#e10600] text-white px-2 py-0.5 rounded-sm uppercase font-bold tracking-widest animate-pulse">
                          Next Event
                        </span>
                      )}
                    </div>
                    <div className={cn(
                      "flex items-center gap-4 text-[10px] text-white/40 uppercase font-medium",
                      isPast && "opacity-40"
                    )}>
                      <div className="flex items-center gap-1">
                        <MapPin size={10} className={isNext ? "text-[#e10600]" : ""} />
                        <span className="truncate">{race.Circuit.Location.locality}, {race.Circuit.Location.country}</span>
                      </div>
                    </div>
                  </div>

                  {/* Date/Time */}
                  <div className={cn(
                    "col-span-4 md:col-span-3 text-right",
                    isPast && "opacity-40"
                  )}>
                    <div className="text-[10px] font-bold text-white/60 mb-0.5">{formatRaceDate(race.date)}</div>
                    {race.time && (
                      <div className="text-[10px] font-mono text-white/30 uppercase">{race.time.split(":").slice(0, 2).join(":")} UTC</div>
                    )}
                  </div>

                  {/* Details Toggle */}
                  <div className="col-span-2 md:col-span-2 flex justify-end">
                    <div className={cn(
                      "p-2 bg-white/5 transition-all duration-300 rounded-sm",
                      isExpanded ? "bg-[#e10600] text-white rotate-90" : "text-white/40 group-hover:bg-white/10"
                    )}>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                </motion.div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden bg-white/[0.02]"
                    >
                      <div className="px-6 py-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-4">
                          <div className="flex flex-col sm:flex-row gap-6">
                            <div className="w-32 h-32 bg-white/5 p-3 rounded-sm shrink-0 border border-white/5 flex items-center justify-center">
                              <img 
                                src={getCircuitImage(race.Circuit.circuitId)} 
                                alt={race.Circuit.circuitName}
                                className="w-full h-full object-contain brightness-0 invert opacity-70 group-hover:opacity-100 transition-opacity"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                  if (e.currentTarget.parentElement) {
                                    e.currentTarget.parentElement.style.display = 'none';
                                  }
                                }}
                              />
                            </div>
                            <div className="space-y-4">
                              <div>
                                <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-1">Circuit Info</div>
                                <div className="text-xl font-black italic uppercase tracking-tight text-white/90 leading-tight">
                                  {race.Circuit.circuitName}
                                </div>
                                <div className="text-[10px] text-white/40 font-bold uppercase tracking-wider mt-1 italic">
                                  {race.Circuit.Location.locality}, {race.Circuit.Location.country}
                                </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-3">
                                <div className="flex items-center gap-2 text-[10px] font-mono text-white/40 bg-white/5 px-2.5 py-1.5 rounded border border-white/5">
                                  <Navigation size={10} className="text-[#e10600]" />
                                  {race.Circuit.Location.lat}, {race.Circuit.Location.long}
                                </div>
                                <div className="flex items-center gap-2 text-[10px] font-mono text-white/40 bg-white/5 px-2.5 py-1.5 rounded border border-white/5">
                                  <AlarmClock size={10} className="text-[#e10600]" />
                                  Starts at {race.time?.split(":").slice(0, 2).join(":") || "N/A"} UTC
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col justify-end gap-3 md:items-end">
                          <a 
                            href={race.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest transition-all border border-white/10 italic"
                          >
                            Full Race Report <ExternalLink size={12} />
                          </a>
                          <a 
                            href={race.Circuit.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest transition-all border border-white/10 italic"
                          >
                            Circuit Wiki <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
