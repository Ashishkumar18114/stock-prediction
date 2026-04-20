import yfinance as yf

SYMBOL_MAP = {
    "NIFTY50":  "^NSEI",
    "SENSEX":   "^BSESN",
    "RELIANCE": "RELIANCE.NS",
    "TCS":      "TCS.NS",
    "INFY":     "INFY.NS",
    "HDFC":     "HDFCBANK.NS",
    "WIPRO":    "WIPRO.NS",
    "ICICI":    "ICICIBANK.NS",
}

def get_real_prices():
    prices = {}
    for name, ticker in SYMBOL_MAP.items():
        try:
            data = yf.Ticker(ticker)
            info = data.fast_info
            prices[name] = round(float(info.last_price), 2)
        except:
            prices[name] = 0
    return prices

if __name__ == "__main__":
    print(get_real_prices())