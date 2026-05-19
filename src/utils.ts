import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDriverImage(driverId: string): string {
  // Common pattern for F1 driver images (often used in community projects)
  // Or fallback to a generic F1 silhouette
  return `https://raw.githubusercontent.com/F1-Ranking/f1-images/main/drivers/${driverId}.png`;
}

export function getConstructorImage(constructorId: string): string {
  const map: Record<string, string> = {
    red_bull: "red-bull-racing",
    red_bull_racing: "red-bull-racing",
    mercedes: "mercedes",
    ferrari: "ferrari",
    mclaren: "mclaren",
    aston_martin: "aston-martin-aramco",
    aston_martin_aramco: "aston-martin-aramco",
    "aston-martin": "aston-martin-aramco",
    "aston-martin-aramco": "aston-martin-aramco",
    alpine: "alpine",
    williams: "williams",
    haas: "haas-f1-team",
    sauber: "kick-sauber",
    kick_sauber: "kick-sauber",
    "stake-f1-team": "kick-sauber",
    audi: "audi",
    cadillac: "cadillac",
    rb: "visa-cash-app-rb",
    vcarb: "visa-cash-app-rb",
    racing_bulls: "visa-cash-app-rb",
    visa_cash_app_rb: "visa-cash-app-rb",
    "visa-cash-app-rb": "visa-cash-app-rb",
  };
  
  const id = map[constructorId] || constructorId.replace(/_/g, '-');
  
  if (id.toLowerCase().includes('audi')) return 'https://upload.wikimedia.org/wikipedia/commons/9/92/Audi-Logo_2016.svg';
  if (id.toLowerCase().includes('cadillac')) return 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Cadillac_logo.svg/1200px-Cadillac_logo.svg.png';
  
  return `https://media.formula1.com/content/dam/fom-website/teams/2024/${id}-logo.png.transform/2col/image.png`;
}

export function getCircuitImage(circuitId: string): string {
  return `https://raw.githubusercontent.com/F1-Ranking/f1-images/main/circuits/${circuitId}.png`;
}

export function getTeamColor(constructorId: string): string {
  const colors: Record<string, string> = {
    red_bull: "#3671C6",
    mercedes: "#27F4D2",
    ferrari: "#E8002D",
    mclaren: "#FF8000",
    aston_martin: "#229971",
    alpine: "#0093CC",
    williams: "#64C4FF",
    rb: "#6692FF",
    vcarb: "#6692FF",
    haas: "#B6BABD",
    sauber: "#52E252",
    kick_sauber: "#52E252",
    alfa: "#C92D4B",
    alphatauri: "#5E8FAA",
    racing_point: "#F596C8",
    renault: "#FFF500",
    force_india: "#F596C8",
    mclaren_honda: "#FF8000",
  };
  return colors[constructorId] || "#e10600";
}

export function formatRaceDate(dateStr: string, timeStr?: string): string {
  if (!dateStr) return "TBD";
  const date = new Date(`${dateStr}${timeStr ? `T${timeStr}` : ""}`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "finished":
      return "text-green-500";
    case "retired":
      return "text-red-500";
    case "accident":
      return "text-orange-500";
    default:
      return "text-gray-400";
  }
}

export function getFlagUrl(nationality: string): string {
  const map: Record<string, string> = {
    'Dutch': 'nl',
    'British': 'gb',
    'Monegasque': 'mc',
    'Spanish': 'es',
    'Australian': 'au',
    'German': 'de',
    'Canadian': 'ca',
    'French': 'fr',
    'Mexican': 'mx',
    'Thai': 'th',
    'Japanese': 'jp',
    'Finnish': 'fi',
    'Danish': 'dk',
    'Chinese': 'cn',
    'American': 'us',
    'Brazilian': 'br',
    'Italian': 'it',
    'Argentine': 'ar',
    'Argentinian': 'ar',
    'New Zealander': 'nz',
    'Swiss': 'ch',
    'Austrian': 'at',
    'Belgian': 'be',
    // Countries
    'Bahrain': 'bh',
    'Saudi Arabia': 'sa',
    'Australia': 'au',
    'Japan': 'jp',
    'China': 'cn',
    'USA': 'us',
    'United States': 'us',
    'Italy': 'it',
    'Monaco': 'mc',
    'Canada': 'ca',
    'Spain': 'es',
    'Austria': 'at',
    'UK': 'gb',
    'Great Britain': 'gb',
    'Hungary': 'hu',
    'Belgium': 'be',
    'Netherlands': 'nl',
    'Azerbaijan': 'az',
    'Singapore': 'sg',
    'Mexico': 'mx',
    'Brazil': 'br',
    'Qatar': 'qa',
    'UAE': 'ae',
  };
  const code = map[nationality] || 'un'; // 'un' as fallback or empty
  return `https://flagcdn.com/w80/${code}.png`;
}
