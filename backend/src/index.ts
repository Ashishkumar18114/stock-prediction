import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import db from "./models/db";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());


app.get("/api/trades", (req, res) => {
  const trades = db.prepare("SELECT * FROM trades ORDER BY traded_at DESC").all();
  res.json({ trades });
});

app.post("/api/trades", (req, res) => {
  const { symbol, type, quantity, price } = req.body;
  if (!symbol || !type || !quantity || !price) return res.status(400).json({ error: "Missing fields" });
  const total = quantity * price;
  const result = db.prepare("INSERT INTO trades (user_id, symbol, type, quantity, price, total) VALUES (1, ?, ?, ?, ?, ?)").run(symbol, type, quantity, price, total);
  res.json({ success: true, id: result.lastInsertRowid, symbol, type, quantity, price, total });
});

app.get("/api/portfolio", (req, res) => {
  const holdings = db.prepare("SELECT * FROM portfolio WHERE user_id = 1").all();
  res.json({ holdings });
});


app.get("/api/trades", (req, res) => {
  const trades = db.prepare("SELECT * FROM trades ORDER BY traded_at DESC").all();
  res.json({ trades });
});

app.post("/api/trades", (req, res) => {
  const { symbol, type, quantity, price } = req.body;
  if (!symbol || !type || !quantity || !price) return res.status(400).json({ error: "Missing fields" });
  const total = quantity * price;
  const result = db.prepare("INSERT INTO trades (user_id, symbol, type, quantity, price, total) VALUES (1, ?, ?, ?, ?, ?)").run(symbol, type, quantity, price, total);
  res.json({ success: true, id: result.lastInsertRowid, symbol, type, quantity, price, total });
});

app.get("/api/portfolio", (req, res) => {
  const holdings = db.prepare("SELECT * FROM portfolio WHERE user_id = 1").all();
  res.json({ holdings });
});


app.get("/api/live-prices", async (req, res) => {
  try {
    const r = await fetch("http://localhost:8001/live-prices");
    const data = await r.json();
    res.json(data);
  } catch {
    res.status(500).json({ error: "ML service unavailable" });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/api/db-test", (req, res) => {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  res.json({ tables });
});

const prices: Record<string,number> = { NIFTY50:22500, SENSEX:74000, RELIANCE:2850, TCS:3900, INFY:1750, HDFC:1680, WIPRO:480, ICICI:1120 };

function tick() {
  Object.keys(prices).forEach(s => {
    prices[s] = parseFloat((prices[s] * (1 + (Math.random()-0.499)*0.003)).toFixed(2));
  });
}

const server = createServer(app);
const wss = new WebSocketServer({ server });

setInterval(() => {
  tick();
  const msg = JSON.stringify({ type:"PRICE_UPDATE", data:{...prices}, timestamp:Date.now() });
  wss.clients.forEach((c) => { if(c.readyState === c.OPEN) c.send(msg); });
}, 1000);

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ type:"PRICE_UPDATE", data:{...prices}, timestamp:Date.now() }));
  ws.on("close", () => {});
});

server.listen(PORT, () => {
  console.log("Backend OK on http://localhost:" + PORT);
  console.log("WebSocket OK on ws://localhost:" + PORT);
});