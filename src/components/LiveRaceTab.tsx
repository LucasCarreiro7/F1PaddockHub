import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { Activity, Gauge, Navigation2, Timer, AlertCircle } from "lucide-react";
import { LiveSession, Race } from "../types";
import { cn, getTeamColor, getFlagUrl } from "../utils";

export default function LiveRaceTab() {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [lastRace, setLastRace] = useState<Race | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [liveRes, lastRes] = await Promise.all([
          axios.get("/api/f1/live"),
          axios.get("/api/f1/last-results")
        ]);
        setSessions(liveRes.data);
        setLastRace(lastRes.data.MRData.RaceTable.Races[0]);
      } catch (error) {
        console.error("Error fetching live/last data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const activeSession = sessions.length > 0 ? sessions[0] : null;

  const poleDriver = lastRace?.Results?.find(r => r.grid === "1");
  const fastestLapDriver = lastRace?.Results?.find(r => r.FastestLap?.rank === "1");

  return (
    <div className="space-y-8 flex flex-col">
      {/* Hero Live Session */}
      <div className="relative h-[400px] rounded-sm bg-zinc-900 border border-white/5 overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10"></div>
        
        {/* Abstract Pattern Background */}
        <div className="absolute inset-0 opacity-20 z-0">
          <div className="absolute top-0 left-0 w-full h-full [background:radial-gradient(circle_at_50%_50%,rgba(225,6,0,0.1),transparent_70%)]"></div>
          <svg className="absolute right-0 top-1/2 -translate-y-1/2" width="600" height="400" viewBox="0 0 600 400" fill="none" stroke="white" strokeWidth="0.5">
            <path d="M100,200 Q200,50 400,100 T500,300" strokeDasharray="4 4" />
            <circle cx="400" cy="100" r="4" fill="#e10600" />
          </svg>
        </div>

        <div className="absolute bottom-10 left-10 z-20 space-y-6 max-w-2xl">
          <div className="flex items-center gap-4">
            <div className={cn(
              "flex items-center gap-2 bg-black/60 px-3 py-1 border border-white/10 rounded-full",
              activeSession ? "text-green-500" : "text-white/40"
            )}>
              <div className={cn("w-1.5 h-1.5 rounded-full", activeSession ? "bg-green-500 animate-pulse" : "bg-current")} />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                {activeSession ? "Live Telemetry" : "System Standby"}
              </span>
            </div>
            {activeSession && (
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">{activeSession.country_name}</span>
            )}
          </div>
          
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-black">Current Session</span>
            <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter italic leading-none">
              {activeSession ? activeSession.session_name.split(' ')[0] : "Paddock"} <br />
              <span className="text-white/40">{activeSession ? activeSession.session_name.split(' ').slice(1).join(' ') : "Center"}</span>
            </h1>
          </div>

          <div className="flex gap-12 pt-4">
            <TelemetryItem 
              label="Location" 
              value={activeSession ? activeSession.circuit_short_name : "Ready"} 
              subValue={activeSession ? activeSession.location : "Global Network"}
            />
            {activeSession && (
              <TelemetryItem 
                label="GMT Offset" 
                value={activeSession.gmt_offset} 
              />
            )}
          </div>
        </div>
      </div>

      {/* Main Grid for Live Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Last Results / Live Timing Table */}
        <div className="lg:col-span-2 bg-zinc-900/40 rounded-sm border border-white/5 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/50 italic">Classification: {lastRace?.raceName || "Results"}</h2>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono opacity-30 uppercase tracking-widest">{lastRace?.season} World Championship</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">
                  <th className="pb-3 px-2">Pos</th>
                  <th className="pb-3 px-2">Driver</th>
                  <th className="pb-3 px-2">Constructor</th>
                  <th className="pb-3 px-2 text-right">Pts</th>
                </tr>
              </thead>
              <tbody className="text-xs font-mono">
                {lastRace?.Results?.map((result, index) => {
                  const teamColor = getTeamColor(result.Constructor.constructorId);
                  return (
                    <tr 
                      key={result.Driver.driverId} 
                      className="group border-b border-white/5 hover:bg-white/5 transition-colors border-l-4"
                      style={{ borderLeftColor: teamColor }}
                    >
                      <td className="py-3 px-2 font-black italic text-sm text-zinc-600 group-hover:text-[#e10600]">{result.position}</td>
                      <td className="py-3 px-2 font-sans font-bold uppercase tracking-tight italic">
                        {result.Driver.givenName.substring(0,1)}. {result.Driver.familyName}
                      </td>
                      <td className="py-3 px-2 text-[10px] text-zinc-400 uppercase font-sans font-medium">{result.Constructor.name}</td>
                      <td className="py-3 px-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-black text-white">{result.points}</span>
                          <div className="w-5 h-3 border border-white/10 overflow-hidden shrink-0">
                            <img 
                              src={getFlagUrl(result.Driver.nationality)} 
                              alt={result.Driver.nationality}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = 'https://flagcdn.com/w80/un.png';
                              }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Controls / Info */}
        <div className="space-y-6">
          <div className="bg-[#e10600]/5 border border-[#e10600]/20 rounded-sm p-6 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-bold uppercase text-[#e10600] tracking-widest">Race Advisory</span>
              <div className="flex items-center gap-1.5 grayscale opacity-50">
                <AlertCircle size={10} />
                <span className="text-[9px] font-mono">System OK</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed italic text-white/70">
              "Green flag conditions across all sectors. Weather system stable at 29°C. Track synchronization active."
            </p>
          </div>

          <div className="bg-zinc-900 border border-white/5 rounded-sm p-6 space-y-6">
            <h3 className="text-[9px] font-bold uppercase tracking-widest text-white/50 border-b border-white/10 pb-4">Race Highlights</h3>
            <div className="space-y-4">
              {poleDriver && (
                <div className="space-y-1">
                  <div className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">Pole Position</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black italic uppercase text-white">
                      {poleDriver.Driver.givenName.substring(0,1)}. {poleDriver.Driver.familyName}
                    </span>
                    <span className="text-[10px] text-white/70 font-bold uppercase tracking-tight italic">
                      {poleDriver.Constructor.name}
                    </span>
                  </div>
                </div>
              )}
              {fastestLapDriver && (
                <div className="space-y-1">
                  <div className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">Fastest Lap</div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-black italic uppercase text-white">
                      {fastestLapDriver.Driver.givenName.substring(0,1)}. {fastestLapDriver.Driver.familyName}
                    </span>
                    <span className="text-[10px] text-white/70 font-bold uppercase tracking-tight italic">
                      {fastestLapDriver.Constructor.name}
                    </span>
                    <div className="text-[11px] text-green-500 font-bold uppercase tracking-tight flex items-center gap-2 bg-green-500/10 px-2 py-0.5 rounded-sm">
                      {fastestLapDriver.FastestLap.Time.time}
                      <Timer size={10} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-zinc-900 border border-white/5 rounded-sm p-6 space-y-6">
            <h3 className="text-[9px] font-bold uppercase tracking-widest text-white/50 border-b border-white/10 pb-4">Network Status</h3>
            <div className="space-y-4">
              <StatusBar label="Telemetry Link" status="Connected" />
              <StatusBar label="Timing Provider" status="Synchronized" />
              <StatusBar label="Global Feed" status="Active" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TelemetryItem({ label, value, subValue }: { label: string, value: string, subValue?: string }) {
  return (
    <div className="space-y-1">
      <div className="text-[9px] uppercase tracking-[0.2em] text-[#e10600] font-black">{label}</div>
      <div className="text-3xl font-black uppercase tracking-tighter italic leading-none">{value}</div>
      {subValue && <div className="text-[10px] uppercase tracking-widest text-white/30 font-medium">{subValue}</div>}
    </div>
  );
}

function StatusBar({ label, status }: { label: string, status: string }) {
  return (
    <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-widest">
      <span className="opacity-40">{label}</span>
      <span className="text-green-500 font-bold">{status}</span>
    </div>
  );
}
