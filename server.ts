import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

// Simple file-based storage for "local" persistence
const LOGS_FILE = path.resolve(process.cwd(), "logs.json");
const LINKS_FILE = path.resolve(process.cwd(), "links.json");

function readJson(file: string, defaultVal: any) {
  try {
    if (fs.existsSync(file)) {
      const data = fs.readFileSync(file, "utf-8");
      console.log(`[Storage] Read from ${file}, length: ${data.length}`);
      return JSON.parse(data);
    } else {
      console.log(`[Storage] File ${file} not found, using default.`);
    }
  } catch (e) {
    console.error(`[Storage] Error reading ${file}:`, e);
  }
  return defaultVal;
}

function writeJson(file: string, data: any) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    console.log(`[Storage] Successfully wrote to ${file}, count: ${data.length}`);
  } catch (e) {
    console.error(`[Storage] Error writing ${file}:`, e);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory cache synced with files
  let credentials = readJson(LOGS_FILE, []);
  let links = readJson(LINKS_FILE, []);

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", storage: "local-server" });
  });

  // --- Links API ---
  app.get("/api/links", (req, res) => {
    // In a real app we'd filter by user, but here we'll just return all for simplicity
    res.json(links);
  });

  app.get("/api/links/:id", (req, res) => {
    const link = links.find((l: any) => l.id === req.params.id);
    if (link) res.json(link);
    else res.status(404).json({ error: "Link not found" });
  });

  app.post("/api/links", (req, res) => {
    const newLink = {
      ...req.body,
      createdAt: new Date().toISOString(),
      id: req.body.id || Math.random().toString(36).substring(2, 9)
    };
    links.push(newLink);
    writeJson(LINKS_FILE, links);
    res.json(newLink);
  });

  // --- Credentials API ---
  app.get("/api/logs", (req, res) => {
    res.json(credentials);
  });

  app.post("/api/capture", (req, res) => {
    const log = {
      ...req.body,
      id: Math.random().toString(36).substring(2, 15),
      serverTimestamp: new Date().toISOString()
    };
    credentials.push(log);
    writeJson(LOGS_FILE, credentials);
    console.log("Captured new credentials:", log.username);
    res.json({ success: true, id: log.id });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Robust path resolution for both dev and bundled prod
    const distPath = path.resolve(process.cwd(), "dist");
    console.log(`Production Mode: Serving static files from: ${distPath}`);
    
    app.use(express.static(distPath));
    
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} (mode: ${process.env.NODE_ENV})`);
  });
}

startServer().catch((err) => {
  console.error("CRITICAL: Failed to start server:", err);
  process.exit(1);
});
