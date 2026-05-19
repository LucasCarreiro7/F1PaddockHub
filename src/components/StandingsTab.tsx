import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { cn, getConstructorImage, getTeamColor, getFlagUrl } from "../utils";
import { DriverStanding, ConstructorStanding } from "../types";

// O modal foi movido para App.tsx — aqui apenas notificamos o pai via prop
interface Props {
  onSelectDriver: (driver: DriverStanding) => void;
}

export default function StandingsTab({ onSelectDriver }: Props) {
  const [type, setType] = useState<"drivers" | "constructors">("drivers");
  const [drivers, setDrivers] = useState<DriverStanding[]>([]);
  const [constructors, setConstructors] = useState<ConstructorStanding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (type === "drivers") {
          const res = await axios.get("/api/f1/standings/drivers");
          setDrivers(res.data.MRData.StandingsTable.StandingsLists[0].DriverStandings);
        } else {
          const res = await axios.get("/api/f1/standings/constructors");
          setConstructors(res.data.MRData.StandingsTable.StandingsLists[0].ConstructorStandings);
        }
      } catch (error) {
        console.error("Error fetching standings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.4em] text-[#e10600] mb-2">
            Championship Standings
          </h2>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic leading-none">
            {type === "drivers" ? "Drivers" : "Constructors"}
          </h1>
        </div>

        <div className="flex border border-white/10 p-0.5 bg-black">
          <button
            onClick={() => setType("drivers")}
            className={cn(
              "px-8 py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all",
              type === "drivers" ? "bg-[#e10600] text-white" : "text-white/40 hover:text-white"
            )}
          >
            Drivers
          </button>
          <button
            onClick={() => setType("constructors")}
            className={cn(
              "px-8 py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all",
              type === "constructors" ? "bg-[#e10600] text-white" : "text-white/40 hover:text-white"
            )}
          >
            Constructors
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-16 bg-zinc-900/50 animate-pulse border border-white/5" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-1 border border-white/5 bg-zinc-900/10 p-1">
          {type === "drivers"
            ? drivers.map((standing, index) => (
                <motion.div
                  key={standing.Driver.driverId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <DriverStandingCard
                    standing={standing}
                    onClick={() => onSelectDriver(standing)}
                  />
                </motion.div>
              ))
            : constructors.map((standing, index) => (
                <motion.div
                  key={standing.Constructor.constructorId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <ConstructorStandingCard
                    standing={standing}
                    index={index}
                    maxPoints={parseInt(constructors[0].points)}
                  />
                </motion.div>
              ))}
        </div>
      )}

      {type === "drivers" && !loading && (
        <p className="text-center text-[10px] text-white/20 uppercase tracking-widest font-bold">
          Clique em um piloto para ver detalhes
        </p>
      )}
    </div>
  );
}

/* ── Cards ──────────────────────────────────────────────────── */

function DriverStandingCard({
  standing,
  onClick,
}: {
  standing: DriverStanding;
  onClick: () => void;
}) {
  const teamColor = getTeamColor(standing.Constructors[0].constructorId);

  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative w-full text-left flex items-center gap-4 bg-zinc-900 border-l-4 py-3 px-6",
        "hover:bg-zinc-800 active:bg-zinc-700 transition-all duration-200 cursor-pointer"
      )}
      style={{ borderLeftColor: teamColor }}
    >
      <div className="w-12 text-center border-r border-white/5 pr-4">
        <span className="text-xl font-black italic font-mono text-white/40 group-hover:text-white transition-colors">
          {standing.position.padStart(2, "0")}
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center gap-2 md:gap-8">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-black uppercase tracking-tight italic truncate leading-none">
            {standing.Driver.givenName}{" "}
            <span className="text-white">{standing.Driver.familyName}</span>
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/30 truncate">
              {standing.Constructors[0].name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-8 md:justify-end">
          <div className="text-right">
            <div className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-0.5">Wins</div>
            <div className="text-sm font-bold font-mono">{standing.wins}</div>
          </div>
          <div className="text-right min-w-[60px]">
            <div className="text-[9px] uppercase tracking-widest text-[#e10600] font-bold mb-0.5">Points</div>
            <div className="text-xl font-black tracking-tighter font-mono leading-none">{standing.points}</div>
          </div>
        </div>
      </div>

      <div className="hidden sm:block w-10 h-7 border border-white/10 overflow-hidden">
        <img
          src={getFlagUrl(standing.Driver.nationality)}
          alt={standing.Driver.nationality}
          className="w-full h-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://flagcdn.com/w80/un.png"; }}
        />
      </div>

      <div className="hidden sm:flex items-center justify-center w-6 opacity-0 group-hover:opacity-100 transition-opacity text-white/30">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </button>
  );
}

function ConstructorStandingCard({
  standing,
  index,
  maxPoints,
}: {
  standing: ConstructorStanding;
  index: number;
  maxPoints: number;
}) {
  const progressWidth = (parseInt(standing.points) / maxPoints) * 100;
  const teamColor = getTeamColor(standing.Constructor.constructorId);

  return (
    <div
      className="group relative flex items-center gap-4 bg-zinc-900 py-3 px-6 hover:bg-zinc-800 transition-all duration-300 border-l-4"
      style={{ borderLeftColor: teamColor }}
    >
      <div className="w-12 text-center border-r border-white/5 pr-4">
        <span className="text-xl font-black italic font-mono text-white/40 group-hover:text-white transition-colors">
          {standing.position.padStart(2, "0")}
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div className="flex-1 min-w-0 flex items-center gap-4">
          <div className="w-10 h-10 flex-shrink-0 p-1 flex items-center justify-center transition-all duration-500 group-hover:scale-105">
            <img
              src={getConstructorImage(standing.Constructor.constructorId)}
              alt={standing.Constructor.name}
              className="max-w-full max-h-full object-contain"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                if (!target.src.includes("raw.githubusercontent.com")) {
                  target.src = `https://raw.githubusercontent.com/F1-Ranking/f1-images/main/constructors/${standing.Constructor.constructorId}.png`;
                } else {
                  target.style.display = "none";
                }
              }}
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-black uppercase tracking-tight italic truncate">
              {standing.Constructor.name}
            </h3>
            <div className="text-[9px] font-bold text-white/30 uppercase tracking-widest mt-0.5">
              {standing.Constructor.nationality}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8 md:justify-end">
          <div className="hidden md:block w-32 h-1 bg-white/5 rounded-full overflow-hidden self-center">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressWidth}%` }}
              transition={{ duration: 1, delay: index * 0.05 }}
              className="h-full"
              style={{ backgroundColor: teamColor }}
            />
          </div>
          <div className="text-right">
            <div className="text-[9px] uppercase tracking-widest text-[#e10600] font-bold mb-0.5">Points</div>
            <div className="text-xl font-black tracking-tighter font-mono leading-none">{standing.points}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
