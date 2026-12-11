import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

LOGIN = os.getenv("MT_LOGIN", "")
PASSWORD = os.getenv("MT_PASSWORD", "")
SERVER = os.getenv("MT_SERVER", "Weltrade-Real")

@app.get("/")
def home():
    return {"status": "real-bridge", "login_set": bool(LOGIN), "server": SERVER, "note": "NO FAKE DATA - returns error if not connected"}

@app.get("/candles")
def candles(symbol: str = "PainX 400", tf: str = "15m", limit: int = 500):
    try:
        from mt5linux import MetaTrader5
        mt5 = MetaTrader5()
        # mt5linux connects to MT5 server directly
        if not mt5.initialize(login=int(LOGIN), password=PASSWORD, server=SERVER):
            return {"error": "MT5 login failed - check MT_LOGIN / MT_PASSWORD / MT_SERVER in Render"}
        tf_map = {"1m": mt5.TIMEFRAME_M1, "5m": mt5.TIMEFRAME_M5, "15m": mt5.TIMEFRAME_M15, "30m": mt5.TIMEFRAME_M30, "1h": mt5.TIMEFRAME_H1}
        rates = mt5.copy_rates_from_pos(symbol, tf_map.get(tf, mt5.TIMEFRAME_M15), 0, limit)
        mt5.shutdown()
        out = []
        for r in rates:
            out.append({"time": int(r[0]), "open": float(r[1]), "high": float(r[2]), "low": float(r[3]), "close": float(r[4])})
        return out
    except Exception as e:
        return {"error": str(e)}
