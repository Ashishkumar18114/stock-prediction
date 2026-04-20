import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin: "http://localhost:3000" }));
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req: any, res: any) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

const prices: Record<string,number> = {
  NIFTY50:22500, SENSEX:74000,
  RELIANCE:2850, TCS:3900,
  INFY:1750, HDFC:1680,
  WIPRO:480, ICICI:1120
};

function tick() {
  Object.keys(prices).forEach((s: string) => {
    prices[s] = parseFloat((prices[s] * (1 + (Math.random()-0.499)*0.003)).toFixed(2));
  });
}

const server = createServer(app);
const wss = new WebSocketServer({ server });

setInterval(() => {
  tick();
  const msg = JSON.stringify({ type:"PRICE_UPDATE", data:{...prices}, timestamp:Date.now() });
  wss.clients.forEach((c: any) => { if(c.readyState === 1) c.send(msg); });
}, 1000);

wss.on("connection", (ws: any) => {
  ws.send(JSON.stringify({ type:"PRICE_UPDATE", data:{...prices}, timestamp:Date.now() }));
  ws.on("close", () => {});
});

server.listen(PORT, () => {
  console.log("Backend OK on http://localhost:" + PORT);
  console.log("WebSocket OK on ws://localhost:" + PORT);
});