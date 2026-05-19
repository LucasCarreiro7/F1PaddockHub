import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { X, Trophy, Zap, Flag, AlertTriangle, Star, ExternalLink, ChevronRight } from "lucide-react";
import { DriverStanding } from "../types";
import { cn, getTeamColor, getFlagUrl } from "../utils";

interface DriverDetails {
  driver: any;
  seasonRaces: any[];
  seasonQualifyings: any[];
  stats: {
    podiums: number;
    dnfs: number;
    polePositions: number;
    fastestLaps: number;
    totalPoints: number;
    bestFinish: number | null;
    racesEntered: number;
  };
}

interface Props {
  standing: DriverStanding | null;
  onClose: () => void;
}

export default function DriverModal({ standing, onClose }: Props) {
  const [details, setDetails] = useState<DriverDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<"stats" | "races">("stats");

  useEffect(() => {
    if (!standing) return;
    setDetails(null);
    setActiveSection("stats");
    setLoading(true);
    axios
      .get(`/api/f1/driver/${standing.Driver.driverId}`)
      .then((res) => setDetails(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [standing]);

  // Bloqueia scroll do body enquanto aberto
  useEffect(() => {
    if (standing) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [standing]);

  // Fecha com Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const teamColor = standing ? getTeamColor(standing.Constructors[0].constructorId) : "#e10600";

  const age = standing?.Driver.dateOfBirth
    ? Math.floor(
        (Date.now() - new Date(standing.Driver.dateOfBirth).getTime()) /
          (365.25 * 24 * 60 * 60 * 1000)
      )
    : null;

  return (
    <AnimatePresence>
      {standing && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)" }}
          />

          {/* Painel lateral */}
          <motion.div
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            style={{ position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 201, width: "100%", maxWidth: "36rem", background: "#0a0a0a", borderLeft: "1px solid rgba(255,255,255,0.1)", overflowY: "auto" }}
          >
            {/* Header */}
            <div
              style={{ background: `linear-gradient(135deg, ${teamColor}22 0%, #0a0a0a 70%)` }}
              className="relative h-48 flex flex-col justify-end px-8 pb-6 overflow-hidden shrink-0"
            >
              <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: teamColor }} />

              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-sm transition-colors"
              >
                <X size={16} />
              </button>

              <div
                className="absolute top-6 right-16 text-8xl font-black italic opacity-10 leading-none select-none pointer-events-none"
                style={{ color: teamColor }}
              >
                {standing.Driver.permanentNumber}
              </div>

              <div className="flex items-end gap-4">
                <div className="w-12 h-8 border border-white/10 overflow-hidden shrink-0">
                  <img
                    src={getFlagUrl(standing.Driver.nationality)}
                    alt={standing.Driver.nationality}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = "https://flagcdn.com/w80/un.png"; }}
                  />
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-[0.3em] text-white/40 font-bold mb-1">
                    {standing.Driver.nationality} · P{standing.position} Championship
                  </div>
                  <h1 className="text-4xl font-black uppercase tracking-tighter italic leading-none">
                    {standing.Driver.givenName}{" "}
                    <span className="text-white">{standing.Driver.familyName}</span>
                  </h1>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    <span
                      className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm"
                      style={{ backgroundColor: `${teamColor}33`, color: teamColor }}
                    >
                      {standing.Constructors[0].name}
                    </span>
                    {age && <span className="text-[10px] text-white/30 font-mono">{age} anos</span>}
                    {standing.Driver.permanentNumber && (
                      <span className="text-[10px] font-black italic text-white/20 tracking-widest">
                        #{standing.Driver.permanentNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Métricas */}
            <div className="grid grid-cols-3 border-b border-white/5">
              <MetricCell label="Pontos"  value={standing.points}          highlight />
              <MetricCell label="Vitórias" value={standing.wins}           />
              <MetricCell label="Posição"  value={`P${standing.position}`} color={teamColor} />
            </div>

            {/* Abas */}
            <div className="flex border-b border-white/5">
              <SectionTab active={activeSection === "stats"} onClick={() => setActiveSection("stats")} label="Estatísticas"  />
              <SectionTab active={activeSection === "races"} onClick={() => setActiveSection("races")} label="Corridas 2025" />
            </div>

            {/* Conteúdo */}
            <div className="p-6">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-14 bg-white/5 animate-pulse rounded-sm" />
                  ))}
                </div>
              ) : details ? (
                activeSection === "stats"
                  ? <StatsSection details={details} standing={standing} teamColor={teamColor} age={age} />
                  : <RacesSection races={details.seasonRaces} teamColor={teamColor} />
              ) : (
                <p className="text-white/20 text-xs italic text-center py-8">Erro ao carregar dados do piloto.</p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Auxiliares ─────────────────────────────────────────────── */

function MetricCell({ label, value, highlight, color }: { label: string; value: string | number; highlight?: boolean; color?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-5 border-r border-white/5 last:border-0">
      <div className="text-[9px] uppercase tracking-widest text-white/30 font-bold mb-1">{label}</div>
      <div
        className={cn("text-2xl font-black italic font-mono leading-none", highlight ? "text-[#e10600]" : "text-white")}
        style={color ? { color } : undefined}
      >
        {value}
      </div>
    </div>
  );
}

function SectionTab({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 py-3 text-[10px] font-bold uppercase tracking-[0.2em] border-b-2 transition-all",
        active ? "border-[#e10600] text-white" : "border-transparent text-white/30 hover:text-white/60"
      )}
    >
      {label}
    </button>
  );
}

function StatsSection({ details, standing, teamColor, age }: { details: DriverDetails; standing: DriverStanding; teamColor: string; age: number | null }) {
  const { stats, driver } = details;

  const seasonStats = [
    { icon: <Flag size={14} />,          label: "Corridas disputadas", value: stats.racesEntered },
    { icon: <Trophy size={14} />,        label: "Pódios na temporada", value: stats.podiums },
    { icon: <Star size={14} />,          label: "Poles na temporada",  value: stats.polePositions },
    { icon: <Zap size={14} />,           label: "Voltas mais rápidas", value: stats.fastestLaps },
    { icon: <ChevronRight size={14} />,  label: "Melhor resultado",    value: stats.bestFinish != null ? `P${stats.bestFinish}` : "—" },
    { icon: <AlertTriangle size={14} />, label: "DNFs",                value: stats.dnfs },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/30 mb-4">Temporada 2025</h3>
        <div className="grid grid-cols-2 gap-2">
          {seasonStats.map((s) => (
            <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-sm px-4 py-3 flex items-center gap-3">
              <span style={{ color: teamColor }}>{s.icon}</span>
              <div>
                <div className="text-[8px] uppercase tracking-widest text-white/30 font-bold leading-none mb-1">{s.label}</div>
                <div className="text-lg font-black italic font-mono leading-none">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {driver && (
        <div>
          <h3 className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/30 mb-4">Informações Pessoais</h3>
          <div className="space-y-0">
            {[
              {
                label: "Data de nascimento",
                value: driver.dateOfBirth
                  ? new Date(driver.dateOfBirth).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })
                  : "—",
              },
              { label: "Idade",         value: age ? `${age} anos` : "—" },
              { label: "Nacionalidade", value: driver.nationality },
              { label: "Código",        value: driver.code || "—" },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-3 border-b border-white/5 text-xs">
                <span className="text-white/30 font-bold uppercase tracking-wider text-[10px]">{item.label}</span>
                <span className="font-bold italic">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {driver?.url && (
        <a
          href={driver.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 border border-white/10 bg-white/[0.02] hover:bg-white/5 text-[10px] font-bold uppercase tracking-widest transition-colors"
        >
          Ver na Wikipedia <ExternalLink size={11} />
        </a>
      )}
    </div>
  );
}

function RacesSection({ races, teamColor }: { races: any[]; teamColor: string }) {
  if (!races.length) {
    return <p className="text-white/30 text-sm italic text-center py-8">Nenhuma corrida disputada ainda nesta temporada.</p>;
  }

  return (
    <div className="space-y-2">
      {races.map((race) => {
        const result = race.Results?.[0];
        if (!result) return null;
        const pos = parseInt(result.position);
        const isPodium = pos <= 3;
        const isDNF =
          result.status?.toLowerCase().includes("retired") ||
          result.status?.toLowerCase().includes("accident");

        return (
          <div key={race.round} className="flex items-center gap-4 bg-white/[0.03] border border-white/5 px-4 py-3 rounded-sm">
            <div className="text-[10px] font-mono text-white/20 w-6 shrink-0">R{race.round}</div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-black italic uppercase truncate leading-none">{race.raceName}</div>
              <div className="text-[9px] text-white/30 font-bold uppercase tracking-wider mt-0.5">
                {race.Circuit?.Location?.country}
              </div>
            </div>

            <div className="text-[9px] text-white/30 font-mono shrink-0">P{result.grid} →</div>

            <div
              className={cn(
                "w-10 text-center py-1 rounded-sm text-sm font-black italic font-mono shrink-0",
                isDNF ? "bg-red-500/10 text-red-400" : isPodium ? "text-white" : "bg-white/5 text-white/60"
              )}
              style={isPodium && !isDNF ? { backgroundColor: `${teamColor}33`, color: teamColor } : undefined}
            >
              {isDNF ? "DNF" : `P${pos}`}
            </div>

            <div className="text-[10px] font-bold font-mono text-white/40 w-8 text-right shrink-0">
              +{result.points}
            </div>
          </div>
        );
      })}
    </div>
  );
}
