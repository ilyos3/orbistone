"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";

type MainTab =
  | "markets"
  | "watchlist"
  | "charts"
  | "technical"
  | "news"
  | "analysis"
  | "calendar"
  | "screener"
  | "tools";

type AssetClass = "stocks" | "crypto" | "commodities" | "indices" | "forex" | "bonds" | "etfs";
type MarketRegion = "US" | "Asia" | "Europe" | "Japan" | "Global";
type ToolSubTab =
  | "currency"
  | "pip"
  | "margin"
  | "profit"
  | "pivot"
  | "fibonacci"
  | "compound"
  | "position";
type CalendarSubTab = "economic" | "earnings" | "holidays" | "dividends";

interface HeatmapTile {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  assetClass: AssetClass;
  region: MarketRegion;
  price: number;
  changePct: number;
  pe?: number;
  divYield?: number;
  rsi: number;
  weight: number;
}

const MARKET_TILES: HeatmapTile[] = [
  // ================= US STOCKS (24) =================
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, pe: 46.2, divYield: 0.03, rsi: 68, weight: 18 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, pe: 34.8, divYield: 0.42, rsi: 59, weight: 18 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, pe: 36.1, divYield: 0.75, rsi: 56, weight: 17 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 214.8, changePct: 2.15, pe: 42.5, divYield: 0, rsi: 63, weight: 15 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 182.5, changePct: -0.68, pe: 23.4, divYield: 0.44, rsi: 47, weight: 15 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", assetClass: "stocks", region: "US", price: 598.3, changePct: 2.64, pe: 27.9, divYield: 0.33, rsi: 64, weight: 14 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 184.6, changePct: 3.18, pe: 38.2, divYield: 1.15, rsi: 66, weight: 13 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 342.9, changePct: -2.45, pe: 88.4, divYield: 0, rsi: 41, weight: 13 },
  { symbol: "BRK.B", tvSymbol: "NYSE:BRK.B", name: "Berkshire Hathaway", sector: "Financials", assetClass: "stocks", region: "US", price: 468.2, changePct: 0.54, pe: 21.3, divYield: 0, rsi: 53, weight: 12 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co.", sector: "Healthcare", assetClass: "stocks", region: "US", price: 812.0, changePct: -1.12, pe: 54.1, divYield: 0.64, rsi: 45, weight: 12 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", assetClass: "stocks", region: "US", price: 246.7, changePct: 1.18, pe: 13.4, divYield: 2.02, rsi: 58, weight: 11 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc.", sector: "Financials", assetClass: "stocks", region: "US", price: 312.4, changePct: 0.44, pe: 30.8, divYield: 0.76, rsi: 52, weight: 10 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth Group", sector: "Healthcare", assetClass: "stocks", region: "US", price: 589.1, changePct: -1.65, rsi: 43, pe: 21.8, divYield: 1.42, weight: 10 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 121.6, changePct: 3.12, pe: 14.9, divYield: 3.25, rsi: 67, weight: 10 },
  { symbol: "MA", tvSymbol: "NYSE:MA", name: "Mastercard Inc.", sector: "Financials", assetClass: "stocks", region: "US", price: 524.8, changePct: 0.79, pe: 35.4, divYield: 0.51, rsi: 55, weight: 9 },
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart Inc.", sector: "Consumer Defensive", assetClass: "stocks", region: "US", price: 91.4, changePct: 1.05, pe: 34.1, divYield: 0.91, rsi: 60, weight: 9 },
  { symbol: "COST", tvSymbol: "NASDAQ:COST", name: "Costco Wholesale", sector: "Consumer Defensive", assetClass: "stocks", region: "US", price: 964.2, changePct: 0.88, pe: 53.6, divYield: 0.48, rsi: 57, weight: 9 },
  { symbol: "PG", tvSymbol: "NYSE:PG", name: "Procter & Gamble", sector: "Consumer Defensive", assetClass: "stocks", region: "US", price: 174.3, changePct: -0.28, pe: 26.5, divYield: 2.31, rsi: 49, weight: 8 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 416.5, changePct: -0.94, pe: 27.1, divYield: 2.16, rsi: 46, weight: 8 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 892.0, changePct: 2.34, pe: 44.8, divYield: 0, rsi: 65, weight: 8 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "Advanced Micro Devices", sector: "Technology", assetClass: "stocks", region: "US", price: 142.8, changePct: -1.88, pe: 41.2, divYield: 0, rsi: 42, weight: 8 },
  { symbol: "CRM", tvSymbol: "NYSE:CRM", name: "Salesforce Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 334.1, changePct: 1.76, pe: 39.5, divYield: 0.48, rsi: 61, weight: 7 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 162.4, changePct: 2.48, pe: 15.8, divYield: 4.02, rsi: 64, weight: 7 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar Inc.", sector: "Industrials", assetClass: "stocks", region: "US", price: 398.7, changePct: 1.29, pe: 18.2, divYield: 1.41, rsi: 58, weight: 7 },

  // ================= ASIA STOCKS (16) =================
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 58400, changePct: 2.45, pe: 11.8, divYield: 2.45, rsi: 61, weight: 18 },
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 1065, changePct: 3.2, pe: 24.6, divYield: 1.35, rsi: 67, weight: 18 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 194500, changePct: 4.1, pe: 9.4, divYield: 0.62, rsi: 70, weight: 15 },
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent Holdings", sector: "Tech & Gaming", assetClass: "stocks", region: "Asia", price: 418.2, changePct: -1.45, pe: 19.2, divYield: 0.81, rsi: 44, weight: 15 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "E-Commerce", assetClass: "stocks", region: "Asia", price: 89.4, changePct: -2.18, pe: 14.5, divYield: 1.12, rsi: 40, weight: 13 },
  { symbol: "1211", tvSymbol: "HKEX:1211", name: "BYD Co. Ltd", sector: "EV & Auto", assetClass: "stocks", region: "Asia", price: 276.8, changePct: 1.92, pe: 21.4, divYield: 1.18, rsi: 59, weight: 12 },
  { symbol: "373220", tvSymbol: "KRX:373220", name: "LG Energy Solution", sector: "Batteries", assetClass: "stocks", region: "Asia", price: 412000, changePct: -0.92, pe: 48.2, divYield: 0, rsi: 46, weight: 11 },
  { symbol: "005380", tvSymbol: "KRX:005380", name: "Hyundai Motor", sector: "Automotive", assetClass: "stocks", region: "Asia", price: 218500, changePct: 1.35, pe: 5.4, divYield: 5.12, rsi: 56, weight: 10 },
  { symbol: "035420", tvSymbol: "KRX:035420", name: "NAVER Corp.", sector: "Internet", assetClass: "stocks", region: "Asia", price: 204500, changePct: 0.85, pe: 18.7, divYield: 0.58, rsi: 54, weight: 9 },
  { symbol: "3690", tvSymbol: "HKEX:3690", name: "Meituan", sector: "Consumer Tech", assetClass: "stocks", region: "Asia", price: 174.6, changePct: 2.75, pe: 26.8, divYield: 0, rsi: 63, weight: 9 },
  { symbol: "2317", tvSymbol: "TWSE:2317", name: "Hon Hai (Foxconn)", sector: "Hardware", assetClass: "stocks", region: "Asia", price: 212.5, changePct: 1.68, pe: 16.4, divYield: 2.54, rsi: 58, weight: 9 },
  { symbol: "2454", tvSymbol: "TWSE:2454", name: "MediaTek Inc.", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 1310, changePct: 2.12, pe: 20.1, divYield: 4.15, rsi: 60, weight: 8 },
  { symbol: "000270", tvSymbol: "KRX:000270", name: "Kia Corp.", sector: "Automotive", assetClass: "stocks", region: "Asia", price: 98600, changePct: 1.15, pe: 4.9, divYield: 5.65, rsi: 55, weight: 8 },
  { symbol: "105560", tvSymbol: "KRX:105560", name: "KB Financial Group", sector: "Financials", assetClass: "stocks", region: "Asia", price: 94200, changePct: 1.84, pe: 7.2, divYield: 3.42, rsi: 61, weight: 8 },
  { symbol: "207940", tvSymbol: "KRX:207940", name: "Samsung Biologics", sector: "Healthcare", assetClass: "stocks", region: "Asia", price: 982000, changePct: -0.64, pe: 58.4, divYield: 0, rsi: 48, weight: 8 },
  { symbol: "035720", tvSymbol: "KRX:035720", name: "Kakao Corp.", sector: "Internet", assetClass: "stocks", region: "Asia", price: 41850, changePct: -1.52, pe: 29.4, divYield: 0.15, rsi: 42, weight: 7 },

  // ================= JAPAN STOCKS (14) =================
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Automotive", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, pe: 9.8, divYield: 2.75, rsi: 58, weight: 18 },
  { symbol: "6758", tvSymbol: "TSE:6758", name: "Sony Group", sector: "Electronics", assetClass: "stocks", region: "Japan", price: 3120, changePct: 2.38, pe: 18.4, divYield: 0.65, rsi: 63, weight: 15 },
  { symbol: "8306", tvSymbol: "TSE:8306", name: "Mitsubishi UFJ", sector: "Financials", assetClass: "stocks", region: "Japan", price: 1842, changePct: 1.12, pe: 12.6, divYield: 2.85, rsi: 57, weight: 14 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Semiconductors", assetClass: "stocks", region: "Japan", price: 24650, changePct: 3.45, pe: 24.2, divYield: 1.92, rsi: 66, weight: 14 },
  { symbol: "9984", tvSymbol: "TSE:9984", name: "SoftBank Group", sector: "Tech Investing", assetClass: "stocks", region: "Japan", price: 9480, changePct: -1.78, pe: 21.5, divYield: 0.46, rsi: 43, weight: 13 },
  { symbol: "6861", tvSymbol: "TSE:6861", name: "Keyence Corp.", sector: "Automation", assetClass: "stocks", region: "Japan", price: 66800, changePct: 0.52, pe: 39.8, divYield: 0.45, rsi: 52, weight: 13 },
  { symbol: "6501", tvSymbol: "TSE:6501", name: "Hitachi Ltd.", sector: "Industrials", assetClass: "stocks", region: "Japan", price: 3890, changePct: 2.84, pe: 25.4, divYield: 1.02, rsi: 65, weight: 12 },
  { symbol: "9983", tvSymbol: "TSE:9983", name: "Fast Retailing (Uniqlo)", sector: "Retail", assetClass: "stocks", region: "Japan", price: 51200, changePct: 0.94, pe: 41.2, divYield: 0.78, rsi: 56, weight: 11 },
  { symbol: "7974", tvSymbol: "TSE:7974", name: "Nintendo Co.", sector: "Gaming", assetClass: "stocks", region: "Japan", price: 8640, changePct: -0.45, pe: 22.8, divYield: 2.15, rsi: 49, weight: 10 },
  { symbol: "8058", tvSymbol: "TSE:8058", name: "Mitsubishi Corp.", sector: "Trading House", assetClass: "stocks", region: "Japan", price: 2685, changePct: 1.48, pe: 11.4, divYield: 3.65, rsi: 58, weight: 10 },
  { symbol: "8316", tvSymbol: "TSE:8316", name: "Sumitomo Mitsui", sector: "Financials", assetClass: "stocks", region: "Japan", price: 3640, changePct: 1.25, pe: 11.9, divYield: 3.12, rsi: 57, weight: 9 },
  { symbol: "4063", tvSymbol: "TSE:4063", name: "Shin-Etsu Chemical", sector: "Materials", assetClass: "stocks", region: "Japan", price: 5490, changePct: -0.82, pe: 19.6, divYield: 1.82, rsi: 47, weight: 9 },
  { symbol: "6857", tvSymbol: "TSE:6857", name: "Advantest Corp.", sector: "Semiconductors", assetClass: "stocks", region: "Japan", price: 8920, changePct: 4.15, pe: 36.4, divYield: 0.42, rsi: 69, weight: 8 },
  { symbol: "4502", tvSymbol: "TSE:4502", name: "Takeda Pharma", sector: "Healthcare", assetClass: "stocks", region: "Japan", price: 4180, changePct: -0.35, pe: 28.5, divYield: 4.55, rsi: 48, weight: 8 },

  // ================= EUROPE STOCKS (14) =================
  { symbol: "ASML", tvSymbol: "EURONEXT:ASML", name: "ASML Holding", sector: "Semiconductors", assetClass: "stocks", region: "Europe", price: 684.5, changePct: 2.95, pe: 32.4, divYield: 0.92, rsi: 64, weight: 18 },
  { symbol: "NOVO-B", tvSymbol: "OMXCOP:NOVO_B", name: "Novo Nordisk", sector: "Healthcare", assetClass: "stocks", region: "Europe", price: 762.0, changePct: -1.64, pe: 33.8, divYield: 1.25, rsi: 43, weight: 17 },
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Software", assetClass: "stocks", region: "Europe", price: 228.9, changePct: 1.74, pe: 38.5, divYield: 0.96, rsi: 61, weight: 16 },
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH Moët Hennessy", sector: "Luxury", assetClass: "stocks", region: "Europe", price: 618.4, changePct: -0.88, pe: 21.4, divYield: 2.1, rsi: 46, weight: 15 },
  { symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca plc", sector: "Healthcare", assetClass: "stocks", region: "Europe", price: 10640, changePct: 0.72, pe: 24.6, divYield: 2.25, rsi: 54, weight: 13 },
  { symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "Energy", assetClass: "stocks", region: "Europe", price: 2610, changePct: 2.15, pe: 10.8, divYield: 4.18, rsi: 62, weight: 13 },
  { symbol: "NESN", tvSymbol: "SIX:NESN", name: "Nestlé S.A.", sector: "Consumer Defensive", assetClass: "stocks", region: "Europe", price: 78.4, changePct: -0.52, pe: 18.2, divYield: 3.82, rsi: 47, weight: 12 },
  { symbol: "SIE", tvSymbol: "XETR:SIE", name: "Siemens AG", sector: "Industrials", assetClass: "stocks", region: "Europe", price: 189.2, changePct: 0.92, pe: 17.6, divYield: 2.54, rsi: 56, weight: 11 },
  { symbol: "HSBA", tvSymbol: "LSE:HSBA", name: "HSBC Holdings", sector: "Financials", assetClass: "stocks", region: "Europe", price: 742, changePct: 0.65, pe: 8.4, divYield: 6.45, rsi: 55, weight: 11 },
  { symbol: "OR", tvSymbol: "EURONEXT:OR", name: "L'Oréal S.A.", sector: "Consumer Defensive", assetClass: "stocks", region: "Europe", price: 342.6, changePct: -1.18, pe: 27.9, divYield: 1.92, rsi: 44, weight: 10 },
  { symbol: "TTE", tvSymbol: "EURONEXT:TTE", name: "TotalEnergies SE", sector: "Energy", assetClass: "stocks", region: "Europe", price: 56.8, changePct: 1.95, pe: 8.9, divYield: 5.42, rsi: 60, weight: 10 },
  { symbol: "AIR", tvSymbol: "EURONEXT:AIR", name: "Airbus SE", sector: "Aerospace", assetClass: "stocks", region: "Europe", price: 148.4, changePct: 1.38, pe: 23.1, divYield: 1.22, rsi: 58, weight: 9 },
  { symbol: "ALV", tvSymbol: "XETR:ALV", name: "Allianz SE", sector: "Financials", assetClass: "stocks", region: "Europe", price: 296.5, changePct: 0.84, pe: 12.1, divYield: 4.65, rsi: 56, weight: 9 },
  { symbol: "SPOT", tvSymbol: "NYSE:SPOT", name: "Spotify Technology", sector: "Streaming", assetClass: "stocks", region: "Europe", price: 472.0, changePct: 3.12, pe: 52.4, divYield: 0, rsi: 67, weight: 8 },

  // ================= CRYPTO (12) =================
  { symbol: "BTC", tvSymbol: "BINANCE:BTCUSDT", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 96420, changePct: 3.42, rsi: 66, weight: 26 },
  { symbol: "ETH", tvSymbol: "BINANCE:ETHUSDT", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "Global", price: 3485, changePct: 2.18, rsi: 61, weight: 18 },
  { symbol: "SOL", tvSymbol: "BINANCE:SOLUSDT", name: "Solana", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 238.4, changePct: 5.64, rsi: 71, weight: 15 },
  { symbol: "XRP", tvSymbol: "BINANCE:XRPUSDT", name: "Ripple XRP", sector: "Payments", assetClass: "crypto", region: "Global", price: 1.48, changePct: -1.85, rsi: 44, weight: 13 },
  { symbol: "BNB", tvSymbol: "BINANCE:BNBUSDT", name: "BNB Chain", sector: "Exchange", assetClass: "crypto", region: "Global", price: 654.2, changePct: 0.78, rsi: 54, weight: 12 },
  { symbol: "DOGE", tvSymbol: "BINANCE:DOGEUSDT", name: "Dogecoin", sector: "Payments", assetClass: "crypto", region: "Global", price: 0.412, changePct: 4.25, rsi: 65, weight: 10 },
  { symbol: "ADA", tvSymbol: "BINANCE:ADAUSDT", name: "Cardano", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 1.04, changePct: -2.4, rsi: 41, weight: 9 },
  { symbol: "AVAX", tvSymbol: "BINANCE:AVAXUSDT", name: "Avalanche", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 44.8, changePct: 1.95, rsi: 58, weight: 9 },
  { symbol: "LINK", tvSymbol: "BINANCE:LINKUSDT", name: "Chainlink", sector: "Oracles", assetClass: "crypto", region: "Global", price: 18.65, changePct: 3.12, rsi: 63, weight: 8 },
  { symbol: "TON", tvSymbol: "OKX:TONUSDT", name: "Toncoin", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 6.42, changePct: -0.95, rsi: 47, weight: 8 },
  { symbol: "DOT", tvSymbol: "BINANCE:DOTUSDT", name: "Polkadot", sector: "Interoperability", assetClass: "crypto", region: "Global", price: 8.75, changePct: 1.15, rsi: 55, weight: 7 },
  { symbol: "SUI", tvSymbol: "BINANCE:SUIUSDT", name: "Sui Network", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 3.68, changePct: 6.18, rsi: 72, weight: 8 },

  // ================= COMMODITIES (10) =================
  { symbol: "USOIL", tvSymbol: "TVC:USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "Global", price: 86.09, changePct: 4.35, rsi: 69, weight: 20 },
  { symbol: "UKOIL", tvSymbol: "TVC:UKOIL", name: "Brent Crude Oil", sector: "Energy", assetClass: "commodities", region: "Global", price: 94.43, changePct: 4.41, rsi: 70, weight: 18 },
  { symbol: "XAUUSD", tvSymbol: "OANDA:XAUUSD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "Global", price: 3635.5, changePct: -0.83, rsi: 48, weight: 20 },
  { symbol: "XAGUSD", tvSymbol: "OANDA:XAGUSD", name: "Silver Spot", sector: "Precious Metals", assetClass: "commodities", region: "Global", price: 41.25, changePct: -1.15, rsi: 46, weight: 13 },
  { symbol: "NATGAS", tvSymbol: "TVC:NATGAS", name: "Natural Gas", sector: "Energy", assetClass: "commodities", region: "Global", price: 3.18, changePct: 2.65, rsi: 62, weight: 12 },
  { symbol: "HG1!", tvSymbol: "COMEX:HG1!", name: "Copper Futures", sector: "Industrial Metals", assetClass: "commodities", region: "Global", price: 4.48, changePct: 1.12, rsi: 56, weight: 12 },
  { symbol: "PL1!", tvSymbol: "NYMEX:PL1!", name: "Platinum Futures", sector: "Precious Metals", assetClass: "commodities", region: "Global", price: 1018.4, changePct: 0.64, rsi: 53, weight: 9 },
  { symbol: "ZW1!", tvSymbol: "CBOT:ZW1!", name: "US Wheat", sector: "Agriculture", assetClass: "commodities", region: "Global", price: 568.5, changePct: -1.42, rsi: 43, weight: 9 },
  { symbol: "ZC1!", tvSymbol: "CBOT:ZC1!", name: "US Corn", sector: "Agriculture", assetClass: "commodities", region: "Global", price: 432.25, changePct: 0.48, rsi: 52, weight: 8 },
  { symbol: "KC1!", tvSymbol: "ICEUS:KC1!", name: "Coffee Arabica", sector: "Softs", assetClass: "commodities", region: "Global", price: 294.6, changePct: 3.28, rsi: 68, weight: 9 },

  // ================= INDICES (10) =================
  { symbol: "US500", tvSymbol: "FOREXCOM:SPXUSD", name: "S&P 500", sector: "US Benchmark", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, rsi: 59, weight: 20 },
  { symbol: "USTECH", tvSymbol: "FOREXCOM:NSXUSD", name: "Nasdaq 100", sector: "US Tech", assetClass: "indices", region: "US", price: 27404.1, changePct: 1.25, rsi: 63, weight: 18 },
  { symbol: "US30", tvSymbol: "FOREXCOM:DJI", name: "Dow Jones 30", sector: "US Blue Chip", assetClass: "indices", region: "US", price: 50993.9, changePct: 0.34, rsi: 55, weight: 15 },
  { symbol: "RUT", tvSymbol: "TVC:RUT", name: "Russell 2000", sector: "US Small Cap", assetClass: "indices", region: "US", price: 2418.6, changePct: -0.58, rsi: 47, weight: 12 },
  { symbol: "KOSPI", tvSymbol: "KRX:KOSPI", name: "KOSPI Composite", sector: "South Korea", assetClass: "indices", region: "Asia", price: 2684.4, changePct: 0.81, rsi: 56, weight: 14 },
  { symbol: "HSI", tvSymbol: "HSI:HSI", name: "Hang Seng Index", sector: "Hong Kong", assetClass: "indices", region: "Asia", price: 19842.0, changePct: -1.14, rsi: 44, weight: 13 },
  { symbol: "NI225", tvSymbol: "TVC:NI225", name: "Nikkei 225", sector: "Japan", assetClass: "indices", region: "Japan", price: 39420.0, changePct: 1.54, rsi: 61, weight: 15 },
  { symbol: "DEU40", tvSymbol: "XETR:DAX", name: "DAX 40", sector: "Germany", assetClass: "indices", region: "Europe", price: 20185.5, changePct: -0.42, rsi: 49, weight: 14 },
  { symbol: "UK100", tvSymbol: "TVC:UKX", name: "FTSE 100", sector: "United Kingdom", assetClass: "indices", region: "Europe", price: 8342.1, changePct: 0.46, rsi: 53, weight: 12 },
  { symbol: "VIX", tvSymbol: "CBOE:VIX", name: "CBOE Volatility Index", sector: "Volatility", assetClass: "indices", region: "US", price: 14.28, changePct: -4.85, rsi: 38, weight: 11 },

  // ================= FOREX (8) =================
  { symbol: "EURUSD", tvSymbol: "FX:EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Europe", price: 1.0842, changePct: 0.28, rsi: 54, weight: 20 },
  { symbol: "USDKRW", tvSymbol: "FX_IDC:USDKRW", name: "USD / KRW", sector: "Asia FX", assetClass: "forex", region: "Asia", price: 1384.5, changePct: -0.45, rsi: 47, weight: 18 },
  { symbol: "USDJPY", tvSymbol: "FX:USDJPY", name: "USD / JPY", sector: "Asia FX", assetClass: "forex", region: "Japan", price: 152.8, changePct: 0.62, rsi: 58, weight: 18 },
  { symbol: "GBPUSD", tvSymbol: "FX:GBPUSD", name: "GBP / USD", sector: "Majors", assetClass: "forex", region: "Europe", price: 1.2765, changePct: 0.19, rsi: 53, weight: 15 },
  { symbol: "DXY", tvSymbol: "TVC:DXY", name: "US Dollar Index", sector: "Index", assetClass: "forex", region: "US", price: 105.4, changePct: -0.31, rsi: 48, weight: 16 },
  { symbol: "AUDUSD", tvSymbol: "FX:AUDUSD", name: "AUD / USD", sector: "Commodity FX", assetClass: "forex", region: "Asia", price: 0.6542, changePct: 0.41, rsi: 55, weight: 12 },
  { symbol: "USDCHF", tvSymbol: "FX:USDCHF", name: "USD / CHF", sector: "Majors", assetClass: "forex", region: "Europe", price: 0.8814, changePct: -0.22, rsi: 49, weight: 12 },
  { symbol: "USDCNH", tvSymbol: "FX:USDCNH", name: "USD / CNH", sector: "Asia FX", assetClass: "forex", region: "Asia", price: 7.241, changePct: -0.18, rsi: 48, weight: 13 },

  // ================= BONDS (6) =================
  { symbol: "US10Y", tvSymbol: "TVC:US10Y", name: "US 10-Year Treasury Yield", sector: "US Sovereign", assetClass: "bonds", region: "US", price: 4.24, changePct: -1.16, rsi: 45, weight: 22 },
  { symbol: "US02Y", tvSymbol: "TVC:US02Y", name: "US 2-Year Treasury Yield", sector: "US Sovereign", assetClass: "bonds", region: "US", price: 4.18, changePct: -0.71, rsi: 47, weight: 18 },
  { symbol: "US30Y", tvSymbol: "TVC:US30Y", name: "US 30-Year Treasury Yield", sector: "US Sovereign", assetClass: "bonds", region: "US", price: 4.46, changePct: -0.89, rsi: 46, weight: 16 },
  { symbol: "DE10Y", tvSymbol: "TVC:DE10Y", name: "Germany 10Y Bund Yield", sector: "Euro Sovereign", assetClass: "bonds", region: "Europe", price: 2.28, changePct: 0.44, rsi: 52, weight: 15 },
  { symbol: "JP10Y", tvSymbol: "TVC:JP10Y", name: "Japan 10Y JGB Yield", sector: "Japan Sovereign", assetClass: "bonds", region: "Japan", price: 1.06, changePct: 1.92, rsi: 62, weight: 15 },
  { symbol: "KR10Y", tvSymbol: "TVC:KR10Y", name: "Korea 10Y KTB Yield", sector: "Korea Sovereign", assetClass: "bonds", region: "Asia", price: 2.94, changePct: -0.34, rsi: 49, weight: 14 },

  // ================= ETFs (8) =================
  { symbol: "SPY", tvSymbol: "AMEX:SPY", name: "SPDR S&P 500 ETF", sector: "US Broad Market", assetClass: "etfs", region: "US", price: 738.9, changePct: 0.71, divYield: 1.18, rsi: 59, weight: 22 },
  { symbol: "QQQ", tvSymbol: "NASDAQ:QQQ", name: "Invesco QQQ Trust", sector: "US Tech", assetClass: "etfs", region: "US", price: 518.4, changePct: 1.24, divYield: 0.54, rsi: 63, weight: 20 },
  { symbol: "SOXX", tvSymbol: "NASDAQ:SOXX", name: "iShares Semiconductor ETF", sector: "Semiconductors", assetClass: "etfs", region: "US", price: 234.8, changePct: 2.86, divYield: 0.68, rsi: 66, weight: 15 },
  { symbol: "IBIT", tvSymbol: "NASDAQ:IBIT", name: "iShares Bitcoin Trust", sector: "Spot Crypto ETF", assetClass: "etfs", region: "US", price: 54.6, changePct: 3.38, divYield: 0, rsi: 66, weight: 15 },
  { symbol: "GLD", tvSymbol: "AMEX:GLD", name: "SPDR Gold Shares", sector: "Commodities ETF", assetClass: "etfs", region: "Global", price: 254.2, changePct: -0.81, divYield: 0, rsi: 48, weight: 14 },
  { symbol: "EWY", tvSymbol: "AMEX:EWY", name: "iShares MSCI South Korea", sector: "Asia Country ETF", assetClass: "etfs", region: "Asia", price: 61.8, changePct: 1.48, divYield: 1.95, rsi: 57, weight: 12 },
  { symbol: "EWJ", tvSymbol: "AMEX:EWJ", name: "iShares MSCI Japan", sector: "Japan Country ETF", assetClass: "etfs", region: "Japan", price: 71.4, changePct: 1.32, divYield: 1.74, rsi: 58, weight: 12 },
  { symbol: "VGK", tvSymbol: "AMEX:VGK", name: "Vanguard FTSE Europe ETF", sector: "Europe ETF", assetClass: "etfs", region: "Europe", price: 68.9, changePct: 0.42, divYield: 3.12, rsi: 52, weight: 12 },
];

const NEWS_ITEMS = [
  { id: 1, title: "Crude Oil WTI surges over 4% as supply tightens across key maritime shipping lanes", source: "Orbistone Wire", time: "12m ago", tag: "Commodities" },
  { id: 2, title: "AI semiconductor rally lifts NVDA, TSMC, SK Hynix, and Tokyo Electron across US & Asia", source: "Global Equities", time: "34m ago", tag: "Equities" },
  { id: 3, title: "Bitcoin holds above $96,400 while Solana and Sui lead layer-1 altcoin inflows", source: "Digital Assets", time: "55m ago", tag: "Crypto" },
  { id: 4, title: "US 10-Year Treasury yield slips to 4.24% ahead of non-farm payrolls and Fed commentary", source: "Rates & Bonds", time: "1h ago", tag: "Bonds" },
  { id: 5, title: "Bank of Korea and Bank of Japan rate differentials keep USD/KRW and USD/JPY in focus", source: "Asia FX Desk", time: "2h ago", tag: "Forex" },
];

const ECONOMIC_CALENDAR = [
  { time: "08:30 EST", country: "US", event: "Initial Jobless Claims", actual: "214K", forecast: "220K", previous: "219K", impact: "High" },
  { time: "10:30 EST", country: "US", event: "EIA Crude Oil Inventories", actual: "-3.10M", forecast: "-1.20M", previous: "0.54M", impact: "High" },
  { time: "14:00 EST", country: "US", event: "FOMC Member Speech", actual: "—", forecast: "—", previous: "—", impact: "High" },
  { time: "19:50 EST", country: "JP", event: "Japan GDP (QoQ) Final", actual: "0.3%", forecast: "0.3%", previous: "0.2%", impact: "Medium" },
  { time: "20:00 EST", country: "KR", event: "South Korea Trade Balance", actual: "$4.85B", forecast: "$4.20B", previous: "$3.90B", impact: "Medium" },
  { time: "05:00 EST", country: "EU", event: "Eurozone CPI (YoY) Flash", actual: "2.2%", forecast: "2.3%", previous: "2.0%", impact: "High" },
];

const EARNINGS_CALENDAR = [
  { date: "Today (AMC)", symbol: "NVDA", company: "NVIDIA Corp.", epsEst: "$0.84", revEst: "$38.1B", marketCap: "$3.62T" },
  { date: "Today (AMC)", symbol: "CRM", company: "Salesforce Inc.", epsEst: "$2.45", revEst: "$9.42B", marketCap: "$321B" },
  { date: "Tomorrow (BMO)", symbol: "005930", company: "Samsung Electronics", epsEst: "₩1,420", revEst: "₩79.4T", marketCap: "₩392T" },
  { date: "Tomorrow (AMC)", symbol: "COST", company: "Costco Wholesale", epsEst: "$3.79", revEst: "$62.1B", marketCap: "$427B" },
  { date: "Thu (BMO)", symbol: "ASML", company: "ASML Holding", epsEst: "€6.12", revEst: "€8.95B", marketCap: "€272B" },
];

const DIVIDEND_CALENDAR = [
  { exDate: "Dec 04, 2026", symbol: "XOM", company: "Exxon Mobil Corp.", dividend: "$0.99", yield: "3.25%", payDate: "Dec 18, 2026" },
  { exDate: "Dec 05, 2026", symbol: "JPM", company: "JPMorgan Chase", dividend: "$1.25", yield: "2.02%", payDate: "Dec 31, 2026" },
  { exDate: "Dec 06, 2026", symbol: "005380", company: "Hyundai Motor", dividend: "₩2,500", yield: "5.12%", payDate: "Dec 27, 2026" },
  { exDate: "Dec 09, 2026", symbol: "SHEL", company: "Shell plc", dividend: "$0.69", yield: "4.18%", payDate: "Dec 23, 2026" },
];

const HOLIDAY_CALENDAR = [
  { date: "Dec 25, 2026", country: "US / EU / UK", exchange: "NYSE, Nasdaq, LSE, XETRA", holiday: "Christmas Day — Closed" },
  { date: "Dec 25, 2026", country: "South Korea", exchange: "KRX (KOSPI / KOSDAQ)", holiday: "Christmas Day — Closed" },
  { date: "Dec 31, 2026", country: "Japan", exchange: "Tokyo Stock Exchange (TSE)", holiday: "Market Holiday — Closed" },
  { date: "Jan 01, 2027", country: "Global", exchange: "All Major Exchanges", holiday: "New Year's Day — Closed" },
];

const FX_RATES_USD: Record<string, number> = {
  USD: 1,
  KRW: 1384.5,
  EUR: 0.9223,
  JPY: 152.8,
  GBP: 0.7834,
  UZS: 12850.0,
  CNY: 7.241,
};

function getHeatmapColor(changePct: number): string {
  if (changePct >= 3.0) return "bg-[#15803d] hover:bg-[#166534] border-emerald-400/45";
  if (changePct >= 1.5) return "bg-[#16a34a] hover:bg-[#15803d] border-emerald-400/35";
  if (changePct > 0) return "bg-[#1e6f43] hover:bg-[#166534] border-emerald-500/25";
  if (changePct === 0) return "bg-slate-700 hover:bg-slate-600 border-slate-500/30";
  if (changePct > -1.5) return "bg-[#88292f] hover:bg-[#7f1d1d] border-rose-500/25";
  if (changePct > -3.0) return "bg-[#b91c1c] hover:bg-[#991b1b] border-rose-400/35";
  return "bg-[#991b1b] hover:bg-[#7f1d1d] border-rose-400/45";
}

export function MarketsExplorer() {
  const { tText } = useLanguage();

  // Single unified sub-navigation state
  const [activeTab, setActiveTab] = useState<MainTab>("markets");

  // Finviz heatmap filters
  const [assetClass, setAssetClass] = useState<AssetClass>("stocks");
  const [region, setRegion] = useState<MarketRegion>("US");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);

  // Selected chart symbol
  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "NASDAQ:AAPL",
    "KRX:005930",
    "TSE:7203",
    "EURONEXT:ASML",
    "BINANCE:BTCUSDT",
    "TVC:USOIL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");

  // Screener filters
  const [screenerClass, setScreenerClass] = useState<string>("all");
  const [screenerRegion, setScreenerRegion] = useState<string>("all");
  const [screenerSignal, setScreenerSignal] = useState<string>("all");

  // Calendar sub-tab
  const [calendarSubTab, setCalendarSubTab] = useState<CalendarSubTab>("economic");

  // Investing.com Tools Suite state
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");

  // 1. Currency Converter
  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");

  // 2. Pip Calculator
  const [pipLots, setPipLots] = useState("1.0");
  const [pipPair, setPipPair] = useState("EUR/USD");

  // 3. Margin Calculator
  const [marginLeverage, setMarginLeverage] = useState("100");
  const [marginPositionUsd, setMarginPositionUsd] = useState("50000");

  // 4. Profit Calculator
  const [profitOpen, setProfitOpen] = useState("1.0800");
  const [profitClose, setProfitClose] = useState("1.0865");
  const [profitUnits, setProfitUnits] = useState("100000");
  const [profitSide, setProfitSide] = useState<"buy" | "sell">("buy");

  // 5. Pivot Point Calculator
  const [pivotHigh, setPivotHigh] = useState("152.40");
  const [pivotLow, setPivotLow] = useState("146.10");
  const [pivotClose, setPivotClose] = useState("148.20");

  // 6. Fibonacci Calculator
  const [fibHigh, setFibHigh] = useState("155.00");
  const [fibLow, setFibLow] = useState("120.00");
  const [fibTrend, setFibTrend] = useState<"up" | "down">("up");

  // 7. Compound Interest / Investment Return Calculator
  const [compInitial, setCompInitial] = useState("10000");
  const [compMonthly, setCompMonthly] = useState("500");
  const [compRate, setCompRate] = useState("10");
  const [compYears, setCompYears] = useState("10");

  // 8. Position Size & Risk Calculator
  const [entryPrice, setEntryPrice] = useState("100");
  const [stopLoss, setStopLoss] = useState("95");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPct, setRiskPct] = useState("1.5");

  const filteredHeatmapTiles = useMemo(() => {
    return MARKET_TILES.filter((tile) => {
      if (tile.assetClass !== assetClass) return false;
      if (
        (assetClass === "stocks" ||
          assetClass === "indices" ||
          assetClass === "forex" ||
          assetClass === "bonds" ||
          assetClass === "etfs") &&
        region !== "Global" &&
        tile.region !== region
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tile.symbol.toLowerCase().includes(q) ||
          tile.name.toLowerCase().includes(q) ||
          tile.sector.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assetClass, region, searchQuery]);

  // Group tiles by sector for authentic Finviz sector clustering
  const sectorGroups = useMemo(() => {
    const groups: Record<string, HeatmapTile[]> = {};
    for (const tile of filteredHeatmapTiles) {
      if (!groups[tile.sector]) groups[tile.sector] = [];
      groups[tile.sector].push(tile);
    }
    return Object.entries(groups);
  }, [filteredHeatmapTiles]);

  const screenerRows = useMemo(() => {
    return MARKET_TILES.filter((item) => {
      if (screenerClass !== "all" && item.assetClass !== screenerClass) return false;
      if (screenerRegion !== "all" && item.region !== screenerRegion) return false;
      if (screenerSignal === "strong_buy" && item.changePct < 2) return false;
      if (screenerSignal === "buy" && item.changePct <= 0) return false;
      if (screenerSignal === "sell" && item.changePct >= 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [screenerClass, screenerRegion, screenerSignal, searchQuery]);

  const openBigChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setActiveTab("charts");
  };

  const toggleWatchlist = (tvSymbol: string) => {
    setWatchlist((prev) =>
      prev.includes(tvSymbol) ? prev.filter((s) => s !== tvSymbol) : [...prev, tvSymbol]
    );
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Markets" },
    { id: "watchlist", label: "Watchlist" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
    { id: "tools", label: "Tools" },
  ];

  const assetOptions: { id: AssetClass; label: string }[] = [
    { id: "stocks", label: "Stock Market" },
    { id: "crypto", label: "Crypto" },
    { id: "commodities", label: "Commodities" },
    { id: "indices", label: "Indices" },
    { id: "forex", label: "Forex" },
    { id: "bonds", label: "Bonds" },
    { id: "etfs", label: "ETFs" },
  ];

  const regionOptions: { id: MarketRegion; label: string }[] = [
    { id: "US", label: "US Market" },
    { id: "Asia", label: "Asia" },
    { id: "Europe", label: "Europe" },
    { id: "Japan", label: "Japan" },
    { id: "Global", label: "All Regions" },
  ];

  const toolItems: { id: ToolSubTab; label: string }[] = [
    { id: "currency", label: "Currency Converter" },
    { id: "pip", label: "Pip Calculator" },
    { id: "margin", label: "Margin Calculator" },
    { id: "profit", label: "Profit Calculator" },
    { id: "pivot", label: "Pivot Point Calculator" },
    { id: "fibonacci", label: "Fibonacci Calculator" },
    { id: "compound", label: "Compound Interest" },
    { id: "position", label: "Position Size & Risk" },
  ];

  // Tool computations
  const convertedFx =
    ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);

  const pipValueUsd = (Number(pipLots) || 0) * (pipPair.includes("JPY") ? 6.54 : 10);

  const requiredMargin =
    (Number(marginLeverage) || 1) > 0
      ? (Number(marginPositionUsd) || 0) / (Number(marginLeverage) || 1)
      : 0;

  const tradeProfit =
    ((Number(profitClose) || 0) - (Number(profitOpen) || 0)) *
    (Number(profitUnits) || 0) *
    (profitSide === "buy" ? 1 : -1);

  const pH = Number(pivotHigh) || 0;
  const pL = Number(pivotLow) || 0;
  const pC = Number(pivotClose) || 0;
  const pp = (pH + pL + pC) / 3;
  const r1 = 2 * pp - pL;
  const s1 = 2 * pp - pH;
  const r2 = pp + (pH - pL);
  const s2 = pp - (pH - pL);
  const r3 = pH + 2 * (pp - pL);
  const s3 = pL - 2 * (pH - pp);

  const fH = Number(fibHigh) || 0;
  const fL = Number(fibLow) || 0;
  const fDiff = fH - fL;
  const fibLevels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0].map((lvl) => ({
    pct: `${(lvl * 100).toFixed(1)}%`,
    price: fibTrend === "up" ? fH - fDiff * lvl : fL + fDiff * lvl,
  }));

  const futureValue = useMemo(() => {
    const P = Number(compInitial) || 0;
    const PMT = Number(compMonthly) || 0;
    const r = (Number(compRate) || 0) / 100 / 12;
    const n = (Number(compYears) || 0) * 12;
    if (r === 0) return P + PMT * n;
    return P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r);
  }, [compInitial, compMonthly, compRate, compYears]);

  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  return (
    <div className="space-y-4">
      {/* SINGLE MAIN SUB-PAGE BAR (with Tools & News) */}
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#0284c7] text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  {tText(tab.label)}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText("Search ticker or name...")}
            className="w-48 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none sm:w-56"
          />
        </div>
      </div>

      {/* 1. MARKETS TAB -> DENSE FINVIZ GREEN & RED MARKET HEATMAP */}
      {activeTab === "markets" && (
        <div className="space-y-3">
          {/* Asset Class & Regional Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/85 bg-[#091227] p-3">
            {/* Asset Class Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tText("Market")}:
              </span>
              {assetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setAssetClass(opt.id);
                    if (opt.id === "crypto" || opt.id === "commodities") {
                      setRegion("Global");
                    } else if (region === "Global" && opt.id === "stocks") {
                      setRegion("US");
                    }
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    assetClass === opt.id
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tText(opt.label)}
                </button>
              ))}
            </div>

            {/* Region Switcher (US, Asia, Europe, Japan, All Regions) */}
            {assetClass !== "crypto" && assetClass !== "commodities" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {tText("Region")}:
                </span>
                {regionOptions.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setRegion(reg.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      region === reg.id
                        ? "bg-sky-600 text-white"
                        : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tText(reg.label)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Finviz-Style Green & Red Sector-Clustered Heatmap */}
          <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold text-white">
                  {assetOptions.find((a) => a.id === assetClass)?.label} —{" "}
                  {regionOptions.find((r) => r.id === region)?.label} {tText("Map")} (
                  {filteredHeatmapTiles.length})
                </span>
                <button
                  type="button"
                  onClick={() => setGroupBySector(!groupBySector)}
                  className="rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-sky-500"
                >
                  {groupBySector ? "View: Grouped by Sector" : "View: Flat Market Cap"}
                </button>
              </div>

              {/* Finviz Color Legend */}
              <div className="flex items-center gap-1 text-[10px] font-bold text-white">
                <span className="rounded bg-[#991b1b] px-2 py-0.5">-3%</span>
                <span className="rounded bg-[#b91c1c] px-2 py-0.5">-2%</span>
                <span className="rounded bg-[#88292f] px-2 py-0.5">-1%</span>
                <span className="rounded bg-slate-700 px-2 py-0.5">0%</span>
                <span className="rounded bg-[#1e6f43] px-2 py-0.5">+1%</span>
                <span className="rounded bg-[#16a34a] px-2 py-0.5">+2%</span>
                <span className="rounded bg-[#15803d] px-2 py-0.5">+3%</span>
              </div>
            </div>

            {filteredHeatmapTiles.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400">
                {tText("No instruments match the selected filter.")}
              </div>
            ) : groupBySector ? (
              <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                {sectorGroups.map(([sectorName, tiles]) => (
                  <div
                    key={sectorName}
                    className="rounded-lg border border-slate-800/90 bg-[#081024] p-2"
                  >
                    <div className="mb-1.5 flex items-center justify-between px-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                        {sectorName}
                      </span>
                      <span className="text-[10px] text-slate-500">{tiles.length}</span>
                    </div>
                    <div className="grid auto-rows-[74px] grid-cols-4 gap-1">
                      {tiles.map((tile) => {
                        const isLarge = tile.weight >= 16;
                        const isMedium = tile.weight >= 12 && tile.weight < 16;
                        const spanClass = isLarge
                          ? "col-span-2 row-span-2"
                          : isMedium
                          ? "col-span-2 row-span-1"
                          : "col-span-2 row-span-1 sm:col-span-1";

                        return (
                          <button
                            key={tile.tvSymbol}
                            type="button"
                            onClick={() => openBigChart(tile.tvSymbol)}
                            className={`flex flex-col items-center justify-center rounded border p-1.5 text-center text-white transition-transform duration-150 hover:z-10 hover:scale-[1.02] ${spanClass} ${getHeatmapColor(
                              tile.changePct
                            )}`}
                          >
                            <span
                              className={`font-extrabold tracking-tight ${
                                isLarge ? "text-lg" : "text-xs sm:text-sm"
                              }`}
                            >
                              {tile.symbol}
                            </span>
                            <span
                              className={`font-bold tabular-nums ${
                                isLarge ? "text-sm" : "text-[11px]"
                              }`}
                            >
                              {tile.changePct >= 0 ? "+" : ""}
                              {tile.changePct.toFixed(2)}%
                            </span>
                            {isLarge && (
                              <span className="mt-0.5 max-w-full truncate text-[10px] text-white/80">
                                {tile.name}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid auto-rows-[86px] grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                {filteredHeatmapTiles.map((tile) => {
                  const isLarge = tile.weight >= 16;
                  const isMedium = tile.weight >= 12 && tile.weight < 16;
                  const spanClass = isLarge
                    ? "col-span-2 row-span-2"
                    : isMedium
                    ? "col-span-2 row-span-1"
                    : "col-span-1 row-span-1";

                  return (
                    <button
                      key={tile.tvSymbol}
                      type="button"
                      onClick={() => openBigChart(tile.tvSymbol)}
                      className={`flex flex-col items-center justify-center rounded border p-2 text-center text-white transition-transform duration-150 hover:z-10 hover:scale-[1.02] ${spanClass} ${getHeatmapColor(
                        tile.changePct
                      )}`}
                    >
                      <span className="text-[9px] uppercase tracking-wider text-white/75">
                        {tile.sector}
                      </span>
                      <span
                        className={`font-extrabold ${
                          isLarge ? "text-xl" : "text-sm"
                        }`}
                      >
                        {tile.symbol}
                      </span>
                      <span className="text-xs font-bold tabular-nums">
                        {tile.changePct >= 0 ? "+" : ""}
                        {tile.changePct.toFixed(2)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CHARTS TAB -> ONLY ONE BIG CLEAN CHART */}
      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={780} />
        </div>
      )}

      {/* 3. WATCHLIST TAB */}
      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{tText("Saved Watchlist")}</h2>
            <span className="text-xs text-slate-400">
              {watchlist.length} {tText("Instruments")}
            </span>
          </div>
          <div className="divide-y divide-slate-800">
            {MARKET_TILES.map((item) => {
              const saved = watchlist.includes(item.tvSymbol);
              return (
                <div
                  key={item.tvSymbol}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => openBigChart(item.tvSymbol)}
                    className="flex items-center gap-3 text-left hover:text-sky-400"
                  >
                    <span className="w-16 font-bold text-white">{item.symbol}</span>
                    <span className="text-slate-300">{item.name}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">
                      {item.assetClass} · {item.region}
                    </span>
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-slate-200">{item.price.toLocaleString()}</span>
                    <span
                      className={`w-16 text-right font-semibold ${
                        item.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {item.changePct >= 0 ? "+" : ""}
                      {item.changePct.toFixed(2)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(item.tvSymbol)}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                        saved
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {saved ? "★ Saved" : "☆ Watch"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 4. TECHNICAL TAB (Moving Averages, RSI, Pivot Signals across all instruments) */}
      {activeTab === "technical" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("Technical Summary, Moving Averages & RSI")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Symbol</th>
                  <th className="py-2">Name</th>
                  <th className="py-2 text-right">RSI (14)</th>
                  <th className="py-2 text-center">Moving Averages</th>
                  <th className="py-2 text-center">Indicators</th>
                  <th className="py-2 text-right">Overall Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {MARKET_TILES.slice(0, 28).map((t) => {
                  const summary =
                    t.changePct >= 2
                      ? "Strong Buy"
                      : t.changePct > 0
                      ? "Buy"
                      : t.changePct <= -2
                      ? "Strong Sell"
                      : "Sell";
                  const isBull = t.changePct > 0;
                  return (
                    <tr
                      key={t.tvSymbol}
                      onClick={() => openBigChart(t.tvSymbol)}
                      className="cursor-pointer hover:bg-slate-800/50"
                    >
                      <td className="py-2.5 font-bold text-sky-400">{t.symbol}</td>
                      <td className="py-2.5">{t.name}</td>
                      <td className="py-2.5 text-right font-mono">{t.rsi.toFixed(1)}</td>
                      <td className="py-2.5 text-center">
                        <span className={isBull ? "text-emerald-400" : "text-rose-400"}>
                          {isBull ? "Buy (10/12)" : "Sell (9/12)"}
                        </span>
                      </td>
                      <td className="py-2.5 text-center">
                        <span className={isBull ? "text-emerald-400" : "text-rose-400"}>
                          {isBull ? "Buy (8/10)" : "Sell (7/10)"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                            isBull
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          }`}
                        >
                          {summary}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 5. NEWS TAB */}
      {activeTab === "news" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Real-Time Market News")}</h2>
          <div className="space-y-3">
            {NEWS_ITEMS.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-slate-800 bg-[#060e21] p-3.5"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-semibold text-sky-300">
                    {n.tag}
                  </span>
                  <span>{n.source}</span>
                  <span>•</span>
                  <span>{n.time}</span>
                </div>
                <p className="text-sm font-medium text-slate-100">{n.title}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. ANALYSIS TAB */}
      {activeTab === "analysis" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-slate-800 bg-[#091227] p-4">
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
              Equities & Semiconductors
            </span>
            <h3 className="mt-2 text-sm font-bold text-white">
              Global Chip Cycle Leadership: US, Korea & Taiwan
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              AI data-center capital expenditure continues to drive relative outperformance across NVDA, AVGO, TSMC, SK Hynix, and Tokyo Electron. Click any block in the Markets heatmap to inspect intraday support and resistance levels.
            </p>
          </Card>
          <Card className="border-slate-800 bg-[#091227] p-4">
            <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              Macro, Rates & Commodities
            </span>
            <h3 className="mt-2 text-sm font-bold text-white">
              Crude Oil Breakout vs. Treasury Yield Compression
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              WTI and Brent crude oil gained over 4% on physical supply tightening, while US 10-year yields eased toward 4.24%, supporting risk appetite across global indices and digital assets.
            </p>
          </Card>
        </div>
      )}

      {/* 7. ECONOMIC, EARNINGS, DIVIDEND & HOLIDAY CALENDARS TAB */}
      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
            {(
              [
                { id: "economic", label: "Economic Calendar" },
                { id: "earnings", label: "Earnings Calendar" },
                { id: "dividends", label: "Dividend Calendar" },
                { id: "holidays", label: "Holiday Calendar" },
              ] as { id: CalendarSubTab; label: string }[]
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCalendarSubTab(c.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  calendarSubTab === c.id
                    ? "bg-sky-600 text-white"
                    : "bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {tText(c.label)}
              </button>
            ))}
          </div>

          {calendarSubTab === "economic" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Time</th>
                    <th className="py-2">Country</th>
                    <th className="py-2">Event</th>
                    <th className="py-2">Actual</th>
                    <th className="py-2">Forecast</th>
                    <th className="py-2">Previous</th>
                    <th className="py-2">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {ECONOMIC_CALENDAR.map((ev, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono text-slate-400">{ev.time}</td>
                      <td className="py-2.5 font-bold">{ev.country}</td>
                      <td className="py-2.5">{ev.event}</td>
                      <td className="py-2.5 font-semibold text-emerald-400">{ev.actual}</td>
                      <td className="py-2.5 text-slate-400">{ev.forecast}</td>
                      <td className="py-2.5 text-slate-400">{ev.previous}</td>
                      <td className="py-2.5">
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          {ev.impact}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {calendarSubTab === "earnings" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Release</th>
                    <th className="py-2">Ticker</th>
                    <th className="py-2">Company</th>
                    <th className="py-2 text-right">EPS Forecast</th>
                    <th className="py-2 text-right">Revenue Forecast</th>
                    <th className="py-2 text-right">Market Cap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {EARNINGS_CALENDAR.map((er, i) => (
                    <tr key={i}>
                      <td className="py-2.5 text-slate-400">{er.date}</td>
                      <td className="py-2.5 font-bold text-sky-400">{er.symbol}</td>
                      <td className="py-2.5">{er.company}</td>
                      <td className="py-2.5 text-right font-mono">{er.epsEst}</td>
                      <td className="py-2.5 text-right font-mono">{er.revEst}</td>
                      <td className="py-2.5 text-right font-mono text-slate-400">{er.marketCap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {calendarSubTab === "dividends" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Ex-Dividend Date</th>
                    <th className="py-2">Ticker</th>
                    <th className="py-2">Company</th>
                    <th className="py-2 text-right">Dividend</th>
                    <th className="py-2 text-right">Yield</th>
                    <th className="py-2 text-right">Payment Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {DIVIDEND_CALENDAR.map((dv, i) => (
                    <tr key={i}>
                      <td className="py-2.5 text-slate-400">{dv.exDate}</td>
                      <td className="py-2.5 font-bold text-sky-400">{dv.symbol}</td>
                      <td className="py-2.5">{dv.company}</td>
                      <td className="py-2.5 text-right font-mono">{dv.dividend}</td>
                      <td className="py-2.5 text-right font-semibold text-emerald-400">{dv.yield}</td>
                      <td className="py-2.5 text-right text-slate-400">{dv.payDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {calendarSubTab === "holidays" && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Date</th>
                    <th className="py-2">Region</th>
                    <th className="py-2">Exchange</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {HOLIDAY_CALENDAR.map((hd, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono text-slate-400">{hd.date}</td>
                      <td className="py-2.5 font-bold">{hd.country}</td>
                      <td className="py-2.5">{hd.exchange}</td>
                      <td className="py-2.5 text-amber-300">{hd.holiday}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* 8. STOCK SCREENER TAB (With Asset Class, Region, Signal & Valuation Filters) */}
      {activeTab === "screener" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">
              {tText("Global Multi-Asset Stock Screener")} ({screenerRows.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={screenerClass}
                onChange={(e) => setScreenerClass(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-slate-200"
              >
                <option value="all">All Asset Classes</option>
                <option value="stocks">Stocks</option>
                <option value="crypto">Crypto</option>
                <option value="commodities">Commodities</option>
                <option value="indices">Indices</option>
                <option value="forex">Forex</option>
                <option value="bonds">Bonds</option>
                <option value="etfs">ETFs</option>
              </select>

              <select
                value={screenerRegion}
                onChange={(e) => setScreenerRegion(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-slate-200"
              >
                <option value="all">All Regions</option>
                <option value="US">US Market</option>
                <option value="Asia">Asia</option>
                <option value="Europe">Europe</option>
                <option value="Japan">Japan</option>
                <option value="Global">Global</option>
              </select>

              <select
                value={screenerSignal}
                onChange={(e) => setScreenerSignal(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-slate-200"
              >
                <option value="all">All Technical Signals</option>
                <option value="strong_buy">Strong Buy (+2% or more)</option>
                <option value="buy">Bullish (Positive)</option>
                <option value="sell">Bearish (Negative)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Name</th>
                  <th className="py-2">Sector</th>
                  <th className="py-2">Region</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change %</th>
                  <th className="py-2 text-right">P/E</th>
                  <th className="py-2 text-right">Div Yield</th>
                  <th className="py-2 text-right">RSI (14)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {screenerRows.map((row) => (
                  <tr
                    key={row.tvSymbol}
                    onClick={() => openBigChart(row.tvSymbol)}
                    className="cursor-pointer hover:bg-slate-800/50"
                  >
                    <td className="py-2.5 font-bold text-sky-400">{row.symbol}</td>
                    <td className="py-2.5">{row.name}</td>
                    <td className="py-2.5 text-slate-400">{row.sector}</td>
                    <td className="py-2.5 text-slate-400">{row.region}</td>
                    <td className="py-2.5 text-right font-mono">{row.price.toLocaleString()}</td>
                    <td
                      className={`py-2.5 text-right font-semibold ${
                        row.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {row.changePct >= 0 ? "+" : ""}
                      {row.changePct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-400">
                      {row.pe ? row.pe.toFixed(1) : "—"}
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-400">
                      {row.divYield !== undefined ? `${row.divYield.toFixed(2)}%` : "—"}
                    </td>
                    <td className="py-2.5 text-right font-mono">{row.rsi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 9. TOOLS TAB -> FULL INVESTING.COM FINANCIAL & TRADING CALCULATOR SUITE */}
      {activeTab === "tools" && (
        <div className="space-y-4">
          {/* Tool Selector Pills */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#091227] p-3">
            {toolItems.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTool === tool.id
                    ? "bg-sky-600 text-white"
                    : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {tText(tool.label)}
              </button>
            ))}
          </div>

          {/* Tool 1: Currency Converter */}
          {activeTool === "currency" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Real-Time Currency Converter</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Amount</label>
                  <input
                    type="number"
                    value={fxAmount}
                    onChange={(e) => setFxAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">From Currency</label>
                  <select
                    value={fxFrom}
                    onChange={(e) => setFxFrom(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  >
                    {Object.keys(FX_RATES_USD).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">To Currency</label>
                  <select
                    value={fxTo}
                    onChange={(e) => setFxTo(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  >
                    {Object.keys(FX_RATES_USD).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-sm font-bold text-emerald-400">
                {Number(fxAmount || 0).toLocaleString()} {fxFrom} ={" "}
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 4 })} {fxTo}
              </div>
            </Card>
          )}

          {/* Tool 2: Forex Pip Calculator */}
          {activeTool === "pip" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Forex Pip Value Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Currency Pair</label>
                  <select
                    value={pipPair}
                    onChange={(e) => setPipPair(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  >
                    <option value="EUR/USD">EUR/USD</option>
                    <option value="GBP/USD">GBP/USD</option>
                    <option value="USD/JPY">USD/JPY</option>
                    <option value="AUD/USD">AUD/USD</option>
                    <option value="USD/CHF">USD/CHF</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Trade Size (Standard Lots)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={pipLots}
                    onChange={(e) => setPipLots(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
                <span className="text-slate-400">Pip Value (Account Currency USD): </span>
                <span className="font-bold text-emerald-400">${pipValueUsd.toFixed(2)} per pip</span>
              </div>
            </Card>
          )}

          {/* Tool 3: Margin Calculator */}
          {activeTool === "margin" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Margin Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Position Size (USD)</label>
                  <input
                    type="number"
                    value={marginPositionUsd}
                    onChange={(e) => setMarginPositionUsd(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Leverage Ratio (1:X)</label>
                  <input
                    type="number"
                    value={marginLeverage}
                    onChange={(e) => setMarginLeverage(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
                <span className="text-slate-400">Required Margin: </span>
                <span className="font-bold text-sky-400">${requiredMargin.toFixed(2)} USD</span>
              </div>
            </Card>
          )}

          {/* Tool 4: Profit Calculator */}
          {activeTool === "profit" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Trade Profit / Loss Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Direction</label>
                  <select
                    value={profitSide}
                    onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  >
                    <option value="buy">Buy / Long</option>
                    <option value="sell">Sell / Short</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Open Price</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={profitOpen}
                    onChange={(e) => setProfitOpen(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Close Price</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={profitClose}
                    onChange={(e) => setProfitClose(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Units / Shares</label>
                  <input
                    type="number"
                    value={profitUnits}
                    onChange={(e) => setProfitUnits(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
                <span className="text-slate-400">Net Profit / Loss: </span>
                <span
                  className={`font-bold ${
                    tradeProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)} USD
                </span>
              </div>
            </Card>
          )}

          {/* Tool 5: Pivot Point Calculator */}
          {activeTool === "pivot" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Classic Pivot Point Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Previous High</label>
                  <input
                    type="number"
                    value={pivotHigh}
                    onChange={(e) => setPivotHigh(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Previous Low</label>
                  <input
                    type="number"
                    value={pivotLow}
                    onChange={(e) => setPivotLow(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Previous Close</label>
                  <input
                    type="number"
                    value={pivotClose}
                    onChange={(e) => setPivotClose(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-2 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-center text-xs">
                <div><div className="text-rose-400">S3</div><div className="font-mono font-bold">{s3.toFixed(2)}</div></div>
                <div><div className="text-rose-400">S2</div><div className="font-mono font-bold">{s2.toFixed(2)}</div></div>
                <div><div className="text-rose-400">S1</div><div className="font-mono font-bold">{s1.toFixed(2)}</div></div>
                <div><div className="text-sky-400">PP</div><div className="font-mono font-bold">{pp.toFixed(2)}</div></div>
                <div><div className="text-emerald-400">R1</div><div className="font-mono font-bold">{r1.toFixed(2)}</div></div>
                <div><div className="text-emerald-400">R2</div><div className="font-mono font-bold">{r2.toFixed(2)}</div></div>
                <div><div className="text-emerald-400">R3</div><div className="font-mono font-bold">{r3.toFixed(2)}</div></div>
              </div>
            </Card>
          )}

          {/* Tool 6: Fibonacci Retracement Calculator */}
          {activeTool === "fibonacci" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Fibonacci Retracement Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Swing High</label>
                  <input
                    type="number"
                    value={fibHigh}
                    onChange={(e) => setFibHigh(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Swing Low</label>
                  <input
                    type="number"
                    value={fibLow}
                    onChange={(e) => setFibLow(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Trend Direction</label>
                  <select
                    value={fibTrend}
                    onChange={(e) => setFibTrend(e.target.value as "up" | "down")}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  >
                    <option value="up">Uptrend Retracement</option>
                    <option value="down">Downtrend Retracement</option>
                  </select>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-2 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-center text-xs">
                {fibLevels.map((f) => (
                  <div key={f.pct}>
                    <div className="text-slate-400">{f.pct}</div>
                    <div className="font-mono font-bold text-sky-400">{f.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Tool 7: Compound Interest & Investment Return Calculator */}
          {activeTool === "compound" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Compound Interest & Investment Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Initial Deposit ($)</label>
                  <input
                    type="number"
                    value={compInitial}
                    onChange={(e) => setCompInitial(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Monthly Contribution ($)</label>
                  <input
                    type="number"
                    value={compMonthly}
                    onChange={(e) => setCompMonthly(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Annual Return (%)</label>
                  <input
                    type="number"
                    value={compRate}
                    onChange={(e) => setCompRate(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Years</label>
                  <input
                    type="number"
                    value={compYears}
                    onChange={(e) => setCompYears(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
                <span className="text-slate-400">Projected Future Portfolio Value: </span>
                <span className="font-bold text-emerald-400">
                  ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            </Card>
          )}

          {/* Tool 8: Position Size & Risk Calculator */}
          {activeTool === "position" && (
            <Card className="border-slate-800 bg-[#091227] p-4">
              <h2 className="mb-3 text-sm font-bold text-white">Position Size & Risk Calculator</h2>
              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Account Balance ($)</label>
                  <input
                    type="number"
                    value={accountSize}
                    onChange={(e) => setAccountSize(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Risk per Trade (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={riskPct}
                    onChange={(e) => setRiskPct(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Entry Price ($)</label>
                  <input
                    type="number"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Stop Loss ($)</label>
                  <input
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-6 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
                <div>
                  <span className="text-slate-400">Max Dollar Risk: </span>
                  <span className="font-bold text-rose-400">${riskDollars.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-400">Recommended Position Size: </span>
                  <span className="font-bold text-emerald-400">{positionShares} shares/units</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
