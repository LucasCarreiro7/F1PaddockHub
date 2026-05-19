import express from "express";
import path from "path";
import axios from "axios";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Cache for static data
  let standingsCache: any = null;
  let lastStandingsUpdate = 0;

  // Endpoints to fetch data from F1 APIs
  
  // Standings
  app.get("/api/f1/standings/drivers", async (req, res) => {
    try {
      const response = await axios.get("https://api.jolpi.ca/ergast/f1/current/driverStandings.json");
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching driver standings:", error);
      res.status(500).json({ error: "Failed to fetch driver standings" });
    }
  });

  app.get("/api/f1/standings/constructors", async (req, res) => {
    try {
      const response = await axios.get("https://api.jolpi.ca/ergast/f1/current/constructorStandings.json");
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching constructor standings:", error);
      res.status(500).json({ error: "Failed to fetch constructor standings" });
    }
  });

  // Schedule
  app.get("/api/f1/schedule", async (req, res) => {
    try {
      const response = await axios.get("https://api.jolpi.ca/ergast/f1/current.json");
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching schedule:", error);
      res.status(500).json({ error: "Failed to fetch schedule" });
    }
  });

  // Live Timing/Session
  // OpenF1 is good for telemetry, but for a general "live race info", 
  // checking active sessions is the first step.
  app.get("/api/f1/live", async (req, res) => {
    try {
      // Check current sessions on OpenF1
      const response = await axios.get("https://api.openf1.org/v1/sessions?active=true");
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching live data:", error);
      res.json([]); // Return empty if error or no live session
    }
  });

  // Results of the last race
  app.get("/api/f1/last-results", async (req, res) => {
    try {
      const response = await axios.get("https://api.jolpi.ca/ergast/f1/current/last/results.json");
      res.json(response.data);
    } catch (error) {
      console.error("Error fetching last results:", error);
      res.status(500).json({ error: "Failed to fetch last results" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Adicionar este endpoint no server.ts, junto com os outros app.get(...)

app.get("/api/f1/driver/:driverId", async (req, res) => {
  try {
    const { driverId } = req.params;

    const [driverRes, resultsRes, qualiRes] = await Promise.allSettled([
      // Info básica + temporadas
      axios.get(`https://api.jolpi.ca/ergast/f1/drivers/${driverId}.json`),
      // Resultados da temporada atual
      axios.get(`https://api.jolpi.ca/ergast/f1/current/drivers/${driverId}/results.json`),
      // Qualificações da temporada atual
      axios.get(`https://api.jolpi.ca/ergast/f1/current/drivers/${driverId}/qualifying.json`),
    ]);

    const driver =
      driverRes.status === "fulfilled"
        ? driverRes.value.data.MRData.DriverTable.Drivers[0]
        : null;

    const races =
      resultsRes.status === "fulfilled"
        ? resultsRes.value.data.MRData.RaceTable.Races
        : [];

    const qualifyings =
      qualiRes.status === "fulfilled"
        ? qualiRes.value.data.MRData.RaceTable.Races
        : [];

    // Calcular estatísticas da temporada
    let podiums = 0;
    let dnfs = 0;
    let polePositions = 0;
    let fastestLaps = 0;
    let totalPoints = 0;
    let bestFinish = 99;

    races.forEach((race: any) => {
      const result = race.Results?.[0];
      if (!result) return;
      const pos = parseInt(result.position);
      if (pos <= 3) podiums++;
      if (pos < bestFinish) bestFinish = pos;
      totalPoints += parseFloat(result.points || "0");
      if (
        result.status &&
        (result.status.toLowerCase().includes("retired") ||
          result.status.toLowerCase().includes("accident") ||
          result.status.toLowerCase().includes("dnf"))
      )
        dnfs++;
      if (result.FastestLap?.rank === "1") fastestLaps++;
    });

    qualifyings.forEach((race: any) => {
      const q = race.QualifyingResults?.[0];
      if (q?.position === "1") polePositions++;
    });

    res.json({
      driver,
      seasonRaces: races,
      seasonQualifyings: qualifyings,
      stats: {
        podiums,
        dnfs,
        polePositions,
        fastestLaps,
        totalPoints,
        bestFinish: bestFinish === 99 ? null : bestFinish,
        racesEntered: races.length,
      },
    });
  } catch (error) {
    console.error("Error fetching driver details:", error);
    res.status(500).json({ error: "Failed to fetch driver details" });
  }
  });

}

startServer();
