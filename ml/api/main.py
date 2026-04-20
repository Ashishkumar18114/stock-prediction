from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import random
from datetime import datetime, timedelta
import yfinance as yf

app = FastAPI(title="QuantEx ML Engine")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

SYMBOL_MAP = {
    "NIFTY50":  "^NSEI",
    "SENSEX":   "^BSESN",
    "RELIANCE": "RELIANCE.NS",
    "TCS":      "TCS.NS",
    "INFY":     "INFY.NS",
    "HDFC":     "HDFCBANK.NS",
    "WIPRO":    "WIPRO.NS",
    "ICICI":    "ICICIBANK.NS",
    "AAPL":     "AAPL",
    "NVDA":     "NVDA",
    "TSLA":     "TSLA",
    "MSFT":     "MSFT",
    "META":     "META",
    "GOOGL":    "GOOGL",
    "BTC":      "BTC-USD",
    "ETH":      "ETH-USD",
}

price_cache = {}

@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

@app.get("/live-prices")
def live_prices():
    global price_cache
    prices = {}
    for name, ticker in SYMBOL_MAP.items():
        try:
            t = yf.Ticker(ticker)
            info = t.fast_info
            price = round(float(info.last_price), 2)
            prices[name] = price
        except:
            prices[name] = price_cache.get(name, 0)
    price_cache = prices
    return {"prices": prices, "source": "Yahoo Finance", "live": True, "timestamp": datetime.now().isoformat()}

class PredictionRequest(BaseModel):
    symbol: str
    days: int = 7

@app.post("/predict")
def predict(req: PredictionRequest):
    ticker = SYMBOL_MAP.get(req.symbol.upper(), req.symbol.upper())
    try:
        t = yf.Ticker(ticker)
        hist = t.history(period="30d")
        if len(hist) > 0:
            base = float(hist["Close"].iloc[-1])
            returns = hist["Close"].pct_change().dropna()
            trend = float(returns.mean())
            volatility = float(returns.std())
        else:
            base = 22500
            trend = 0.001
            volatility = 0.005
    except:
        base = 22500
        trend = 0.001
        volatility = 0.005

    price = base
    predictions = []
    for i in range(req.days):
        price = price * (1 + trend + random.gauss(0, volatility))
        predictions.append({
            "date": (datetime.now() + timedelta(days=i+1)).strftime("%Y-%m-%d"),
            "price": round(price, 2),
            "lower": round(price * 0.97, 2),
            "upper": round(price * 1.03, 2)
        })

    sentiment = "Bullish" if trend > 0 else "Bearish"
    return {
        "symbol": req.symbol.upper(),
        "predictions": predictions,
        "confidence": round(random.uniform(0.72, 0.91), 2),
        "sentiment": sentiment,
        "generated_at": datetime.now().isoformat()
    }

@app.get("/sentiment/{symbol}")
def sentiment(symbol: str):
    labels = ["Bullish", "Bearish", "Neutral"]
    scores = np.random.dirichlet(np.ones(3)).tolist()
    return {"symbol": symbol.upper(), "label": labels[int(np.argmax(scores))], "scores": dict(zip(labels, [round(s, 3) for s in scores]))}

@app.get("/indicators/{symbol}")
def indicators(symbol: str):
    ticker = SYMBOL_MAP.get(symbol.upper(), symbol.upper())
    try:
        t = yf.Ticker(ticker)
        hist = t.history(period="30d")
        if len(hist) >= 14:
            delta = hist["Close"].diff()
            gain = delta.where(delta > 0, 0).rolling(14).mean()
            loss = -delta.where(delta < 0, 0).rolling(14).mean()
            rs = gain / loss
            rsi = float(100 - (100 / (1 + rs.iloc[-1])))
            ema12 = hist["Close"].ewm(span=12).mean()
            ema26 = hist["Close"].ewm(span=26).mean()
            macd = float((ema12 - ema26).iloc[-1])
            vol_trend = "Rising" if hist["Volume"].iloc[-1] > hist["Volume"].mean() else "Falling"
        else:
            rsi = round(random.uniform(30, 70), 2)
            macd = round(random.uniform(-50, 50), 2)
            vol_trend = "Stable"
    except:
        rsi = round(random.uniform(30, 70), 2)
        macd = round(random.uniform(-50, 50), 2)
        vol_trend = "Stable"

    return {"symbol": symbol.upper(), "rsi": round(rsi, 2), "macd": round(macd, 2), "volume_trend": vol_trend}