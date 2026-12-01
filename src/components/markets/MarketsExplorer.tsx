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

type AssetClass = "stocks" | "bonds" | "indices" | "commodities" | "crypto" | "forex" | "etfs";
type CountryRegion =
  | "All"
  | "US"
  | "China"
  | "Japan"
  | "South Korea"
  | "Taiwan"
  | "India"
  | "UK"
  | "Germany"
  | "France"
  | "Canada"
  | "Others";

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

interface MarketTile {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  assetClass: AssetClass;
  region: CountryRegion;
  price: number;
  changePct: number;
  rsi: number;
  weight: number;
}

const MARKET_DATA: MarketTile[] = [
  // 1. US STOCKS
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, rsi: 68.4, weight: 20 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, rsi: 55.2, weight: 20 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, rsi: 56.8, weight: 19 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 184.6, changePct: 3.18, rsi: 65.1, weight: 15 },
  { symbol: "ORCL", tvSymbol: "NYSE:ORCL", name: "Oracle Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 188.4, changePct: 2.12, rsi: 61.3, weight: 13 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "Advanced Micro Devices", sector: "Technology", assetClass: "stocks", region: "US", price: 142.8, changePct: -1.88, rsi: 44.2, weight: 12 },
  { symbol: "PLTR", tvSymbol: "NASDAQ:PLTR", name: "Palantir Technologies", sector: "Technology", assetClass: "stocks", region: "US", price: 66.8, changePct: 4.92, rsi: 72.1, weight: 11 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 214.8, changePct: 2.15, rsi: 61.8, weight: 18 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 342.9, changePct: -2.45, rsi: 43.5, weight: 16 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 416.5, changePct: -0.94, rsi: 48.2, weight: 12 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 182.5, changePct: -0.68, rsi: 48.1, weight: 18 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", assetClass: "stocks", region: "US", price: 598.3, changePct: 2.64, rsi: 63.4, weight: 16 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 892.0, changePct: 2.34, rsi: 62.0, weight: 12 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", assetClass: "stocks", region: "US", price: 246.7, changePct: 1.18, rsi: 57.5, weight: 15 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc.", sector: "Financials", assetClass: "stocks", region: "US", price: 312.4, changePct: 0.44, rsi: 53.9, weight: 13 },
  { symbol: "GS", tvSymbol: "NYSE:GS", name: "Goldman Sachs", sector: "Financials", assetClass: "stocks", region: "US", price: 598.0, changePct: 2.28, rsi: 61.7, weight: 12 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co.", sector: "Healthcare", assetClass: "stocks", region: "US", price: 812.0, changePct: -1.12, rsi: 46.5, weight: 15 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth Group", sector: "Healthcare", assetClass: "stocks", region: "US", price: 589.1, changePct: -1.65, rsi: 44.1, weight: 14 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 121.6, changePct: 3.12, rsi: 64.9, weight: 15 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 162.4, changePct: 1.38, rsi: 58.2, weight: 12 },
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart Inc.", sector: "Consumer Defensive", assetClass: "stocks", region: "US", price: 91.4, changePct: 1.05, rsi: 56.5, weight: 14 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar Inc.", sector: "Industrials", assetClass: "stocks", region: "US", price: 398.7, changePct: 1.29, rsi: 57.6, weight: 12 },

  // 2. China
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent Holdings", sector: "Communication", assetClass: "stocks", region: "China", price: 418.2, changePct: -1.45, rsi: 45.2, weight: 18 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 89.4, changePct: -2.18, rsi: 42.6, weight: 16 },
  { symbol: "1211", tvSymbol: "HKEX:1211", name: "BYD Co. Ltd", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 276.8, changePct: 1.92, rsi: 59.8, weight: 14 },
  { symbol: "1810", tvSymbol: "HKEX:1810", name: "Xiaomi Corp.", sector: "Technology", assetClass: "stocks", region: "China", price: 28.4, changePct: 3.45, rsi: 66.4, weight: 13 },
  { symbol: "PDD", tvSymbol: "NASDAQ:PDD", name: "PDD Holdings", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 114.2, changePct: 1.28, rsi: 56.7, weight: 12 },
  { symbol: "300750", tvSymbol: "SZSE:300750", name: "CATL", sector: "Industrials", assetClass: "stocks", region: "China", price: 264.5, changePct: 2.35, rsi: 61.5, weight: 13 },

  // 3. Japan
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Consumer Cyclical", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, rsi: 58.6, weight: 18 },
  { symbol: "6758", tvSymbol: "TSE:6758", name: "Sony Group", sector: "Technology", assetClass: "stocks", region: "Japan", price: 3120, changePct: 2.38, rsi: 61.9, weight: 15 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Technology", assetClass: "stocks", region: "Japan", price: 24650, changePct: 3.45, rsi: 66.8, weight: 15 },
  { symbol: "8306", tvSymbol: "TSE:8306", name: "Mitsubishi UFJ", sector: "Financials", assetClass: "stocks", region: "Japan", price: 1842, changePct: 1.12, rsi: 56.9, weight: 13 },
  { symbol: "6501", tvSymbol: "TSE:6501", name: "Hitachi Ltd.", sector: "Industrials", assetClass: "stocks", region: "Japan", price: 3890, changePct: 2.84, rsi: 63.7, weight: 13 },

  // 4. South Korea
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 58400, changePct: 2.45, rsi: 62.1, weight: 20 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 194500, changePct: 4.1, rsi: 68.9, weight: 17 },
  { symbol: "005380", tvSymbol: "KRX:005380", name: "Hyundai Motor", sector: "Consumer Cyclical", assetClass: "stocks", region: "South Korea", price: 218500, changePct: 1.35, rsi: 57.6, weight: 13 },
  { symbol: "373220", tvSymbol: "KRX:373220", name: "LG Energy Solution", sector: "Industrials", assetClass: "stocks", region: "South Korea", price: 412000, changePct: -0.92, rsi: 47.4, weight: 12 },
  { symbol: "105560", tvSymbol: "KRX:105560", name: "KB Financial Group", sector: "Financials", assetClass: "stocks", region: "South Korea", price: 89400, changePct: 2.12, rsi: 60.8, weight: 11 },

  // 5. Taiwan
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1065, changePct: 3.2, rsi: 65.4, weight: 20 },
  { symbol: "2317", tvSymbol: "TWSE:2317", name: "Hon Hai (Foxconn)", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 212.5, changePct: 1.68, rsi: 58.9, weight: 14 },
  { symbol: "2454", tvSymbol: "TWSE:2454", name: "MediaTek Inc.", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1310, changePct: 2.12, rsi: 60.6, weight: 13 },

  // 6. India
  { symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance Industries", sector: "Energy", assetClass: "stocks", region: "India", price: 1292.4, changePct: 1.45, rsi: 58.1, weight: 18 },
  { symbol: "TCS", tvSymbol: "NSE:TCS", name: "Tata Consultancy", sector: "Technology", assetClass: "stocks", region: "India", price: 4268.0, changePct: 1.82, rsi: 59.6, weight: 16 },
  { symbol: "HDFCBANK", tvSymbol: "NSE:HDFCBANK", name: "HDFC Bank Ltd.", sector: "Financials", assetClass: "stocks", region: "India", price: 1794.5, changePct: 0.94, rsi: 55.8, weight: 14 },

  // 7. UK
  { symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca plc", sector: "Healthcare", assetClass: "stocks", region: "UK", price: 10640, changePct: 0.72, rsi: 54.5, weight: 18 },
  { symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "Energy", assetClass: "stocks", region: "UK", price: 2610, changePct: 2.15, rsi: 60.9, weight: 16 },
  { symbol: "HSBA", tvSymbol: "LSE:HSBA", name: "HSBC Holdings", sector: "Financials", assetClass: "stocks", region: "UK", price: 742, changePct: 0.65, rsi: 54.1, weight: 14 },

  // 8. Germany
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Technology", assetClass: "stocks", region: "Germany", price: 228.9, changePct: 1.74, rsi: 59.3, weight: 18 },
  { symbol: "SIE", tvSymbol: "XETR:SIE", name: "Siemens AG", sector: "Industrials", assetClass: "stocks", region: "Germany", price: 189.2, changePct: 0.92, rsi: 55.6, weight: 15 },
  { symbol: "ALV", tvSymbol: "XETR:ALV", name: "Allianz SE", sector: "Financials", assetClass: "stocks", region: "Germany", price: 296.5, changePct: 0.84, rsi: 55.1, weight: 13 },

  // 9. France
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH Moët Hennessy", sector: "Consumer Cyclical", assetClass: "stocks", region: "France", price: 618.4, changePct: -0.88, rsi: 47.0, weight: 18 },
  { symbol: "OR", tvSymbol: "EURONEXT:OR", name: "L'Oréal S.A.", sector: "Consumer Defensive", assetClass: "stocks", region: "France", price: 342.6, changePct: -1.18, rsi: 45.8, weight: 14 },
  { symbol: "TTE", tvSymbol: "EURONEXT:TTE", name: "TotalEnergies SE", sector: "Energy", assetClass: "stocks", region: "France", price: 56.8, changePct: 1.95, rsi: 59.9, weight: 13 },

  // 10. Canada
  { symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank of Canada", sector: "Financials", assetClass: "stocks", region: "Canada", price: 174.2, changePct: 0.85, rsi: 55.4, weight: 18 },
  { symbol: "SHOP", tvSymbol: "NASDAQ:SHOP", name: "Shopify Inc.", sector: "Technology", assetClass: "stocks", region: "Canada", price: 140.89, changePct: 2.94, rsi: 64.2, weight: 15 },
  { symbol: "ENB", tvSymbol: "TSX:ENB", name: "Enbridge Inc.", sector: "Energy", assetClass: "stocks", region: "Canada", price: 59.8, changePct: 1.45, rsi: 58.0, weight: 13 },

  // 11. Others
  { symbol: "ASML", tvSymbol: "NASDAQ:ASML", name: "ASML Holding (NL)", sector: "Technology", assetClass: "stocks", region: "Others", price: 684.5, changePct: 2.95, rsi: 64.3, weight: 18 },
  { symbol: "NOVO-B", tvSymbol: "OMXCOP:NOVO_B", name: "Novo Nordisk (DK)", sector: "Healthcare", assetClass: "stocks", region: "Others", price: 762.0, changePct: -1.64, rsi: 44.5, weight: 17 },
  { symbol: "NESN", tvSymbol: "SIX:NESN", name: "Nestlé S.A. (CH)", sector: "Consumer Defensive", assetClass: "stocks", region: "Others", price: 78.4, changePct: -0.52, rsi: 48.3, weight: 14 },
  { symbol: "BHP", tvSymbol: "ASX:BHP", name: "BHP Group (AU)", sector: "Materials", assetClass: "stocks", region: "Others", price: 41.2, changePct: 1.18, rsi: 56.5, weight: 14 },

  // BONDS (Sovereign Yields across regions)
  { symbol: "US02Y", tvSymbol: "TVC:US02Y", name: "US 2Y Treasury Yield", sector: "Short Maturities", assetClass: "bonds", region: "US", price: 4.18, changePct: -0.71, rsi: 48.1, weight: 18 },
  { symbol: "US05Y", tvSymbol: "TVC:US05Y", name: "US 5Y Treasury Yield", sector: "Mid Maturities", assetClass: "bonds", region: "US", price: 4.12, changePct: -0.95, rsi: 47.2, weight: 16 },
  { symbol: "US10Y", tvSymbol: "TVC:US10Y", name: "US 10Y Treasury Yield", sector: "Benchmark", assetClass: "bonds", region: "US", price: 4.24, changePct: -1.16, rsi: 46.2, weight: 20 },
  { symbol: "US30Y", tvSymbol: "TVC:US30Y", name: "US 30Y Treasury Yield", sector: "Long Maturities", assetClass: "bonds", region: "US", price: 4.46, changePct: -0.89, rsi: 47.4, weight: 17 },
  { symbol: "CA10Y", tvSymbol: "TVC:CA10Y", name: "Canada 10Y Bond Yield", sector: "Benchmark", assetClass: "bonds", region: "Canada", price: 3.28, changePct: -0.61, rsi: 48.5, weight: 15 },
  { symbol: "JP10Y", tvSymbol: "TVC:JP10Y", name: "Japan 10Y JGB Yield", sector: "Benchmark", assetClass: "bonds", region: "Japan", price: 1.06, changePct: 1.92, rsi: 59.8, weight: 16 },
  { symbol: "KR10Y", tvSymbol: "TVC:KR10Y", name: "South Korea 10Y Bond", sector: "Benchmark", assetClass: "bonds", region: "South Korea", price: 2.98, changePct: -0.67, rsi: 48.2, weight: 16 },
  { symbol: "CN10Y", tvSymbol: "TVC:CN10Y", name: "China 10Y Govt Yield", sector: "Benchmark", assetClass: "bonds", region: "China", price: 2.04, changePct: -0.97, rsi: 46.8, weight: 15 },
  { symbol: "IN10Y", tvSymbol: "TVC:IN10Y", name: "India 10Y Govt Yield", sector: "Benchmark", assetClass: "bonds", region: "India", price: 6.78, changePct: -0.29, rsi: 49.5, weight: 15 },
  { symbol: "GB10Y", tvSymbol: "TVC:GB10Y", name: "UK 10Y Gilt Yield", sector: "Benchmark", assetClass: "bonds", region: "UK", price: 4.36, changePct: -0.46, rsi: 49.0, weight: 15 },
  { symbol: "DE10Y", tvSymbol: "TVC:DE10Y", name: "Germany 10Y Bund Yield", sector: "Benchmark", assetClass: "bonds", region: "Germany", price: 2.28, changePct: -0.87, rsi: 47.6, weight: 16 },
  { symbol: "FR10Y", tvSymbol: "TVC:FR10Y", name: "France 10Y OAT Yield", sector: "Benchmark", assetClass: "bonds", region: "France", price: 3.04, changePct: -0.33, rsi: 49.4, weight: 15 },

  // INDICES, COMMODITIES, CRYPTO, FOREX, ETFs
  { symbol: "SPX", tvSymbol: "SP:SPX", name: "S&P 500 Index", sector: "North America", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, rsi: 55.1, weight: 20 },
  { symbol: "NDX", tvSymbol: "NASDAQ:NDX", name: "Nasdaq 100", sector: "North America", assetClass: "indices", region: "US", price: 27404.1, changePct: 1.25, rsi: 58.2, weight: 18 },
  { symbol: "NI225", tvSymbol: "TVC:NI225", name: "Nikkei 225", sector: "Asia Pacific", assetClass: "indices", region: "Japan", price: 39420.0, changePct: 1.54, rsi: 59.1, weight: 16 },
  { symbol: "KOSPI", tvSymbol: "KRX:KOSPI", name: "KOSPI Composite", sector: "Asia Pacific", assetClass: "indices", region: "South Korea", price: 2684.4, changePct: 0.81, rsi: 55.3, weight: 15 },
  { symbol: "HSI", tvSymbol: "HSI:HSI", name: "Hang Seng Index", sector: "Asia Pacific", assetClass: "indices", region: "China", price: 19640.0, changePct: -1.12, rsi: 46.5, weight: 14 },
  { symbol: "TAIEX", tvSymbol: "TWSE:TAIEX", name: "Taiwan Weighted", sector: "Asia Pacific", assetClass: "indices", region: "Taiwan", price: 23180.0, changePct: 1.84, rsi: 60.2, weight: 14 },
  { symbol: "NIFTY", tvSymbol: "NSE:NIFTY", name: "Nifty 50", sector: "Asia Pacific", assetClass: "indices", region: "India", price: 24480.0, changePct: 1.15, rsi: 57.1, weight: 14 },
  { symbol: "DAX", tvSymbol: "XETR:DAX", name: "DAX 40", sector: "Europe", assetClass: "indices", region: "Germany", price: 20185.5, changePct: -0.42, rsi: 49.4, weight: 14 },
  { symbol: "UKX", tvSymbol: "FTSE:UKX", name: "FTSE 100", sector: "Europe", assetClass: "indices", region: "UK", price: 8342.1, changePct: 0.46, rsi: 53.1, weight: 13 },
  { symbol: "CAC", tvSymbol: "EURONEXT:PX1", name: "CAC 40", sector: "Europe", assetClass: "indices", region: "France", price: 7384.0, changePct: -0.35, rsi: 49.8, weight: 13 },
  { symbol: "TSX", tvSymbol: "TSX:TSX", name: "S&P/TSX Composite", sector: "North America", assetClass: "indices", region: "Canada", price: 25410.0, changePct: 0.68, rsi: 54.6, weight: 13 },

  { symbol: "USOIL", tvSymbol: "TVC:USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "All", price: 86.09, changePct: 4.35, rsi: 69.8, weight: 20 },
  { symbol: "UKOIL", tvSymbol: "TVC:UKOIL", name: "Brent Crude Oil", sector: "Energy", assetClass: "commodities", region: "All", price: 94.43, changePct: 4.41, rsi: 70.1, weight: 18 },
  { symbol: "XAUUSD", tvSymbol: "TVC:GOLD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 3635.5, changePct: -0.83, rsi: 47.6, weight: 20 },
  { symbol: "XAGUSD", tvSymbol: "TVC:SILVER", name: "Silver Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 41.25, changePct: -1.15, rsi: 46.1, weight: 14 },
  { symbol: "COPPER", tvSymbol: "COMEX:HG1!", name: "Copper Futures", sector: "Industrial Metals", assetClass: "commodities", region: "All", price: 4.48, changePct: 1.12, rsi: 56.5, weight: 13 },
  { symbol: "COFFEE", tvSymbol: "ICEUS:KC1!", name: "Coffee Arabica", sector: "Agriculture", assetClass: "commodities", region: "All", price: 294.6, changePct: 3.28, rsi: 65.8, weight: 11 },

  { symbol: "BTC", tvSymbol: "BINANCE:BTCUSDT", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "All", price: 96420, changePct: 3.42, rsi: 66.2, weight: 22 },
  { symbol: "ETH", tvSymbol: "BINANCE:ETHUSDT", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "All", price: 3485, changePct: 2.18, rsi: 61.1, weight: 18 },
  { symbol: "SOL", tvSymbol: "BINANCE:SOLUSDT", name: "Solana", sector: "Layer 1", assetClass: "crypto", region: "All", price: 238.4, changePct: 5.64, rsi: 73.4, weight: 15 },
  { symbol: "XRP", tvSymbol: "BINANCE:XRPUSDT", name: "Ripple XRP", sector: "Payments", assetClass: "crypto", region: "All", price: 1.48, changePct: -1.85, rsi: 44.3, weight: 14 },

  { symbol: "EURUSD", tvSymbol: "FX:EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Germany", price: 1.0842, changePct: 0.28, rsi: 52.4, weight: 20 },
  { symbol: "USDKRW", tvSymbol: "FX_IDC:USDKRW", name: "USD / KRW", sector: "Asia FX", assetClass: "forex", region: "South Korea", price: 1384.5, changePct: -0.45, rsi: 48.9, weight: 18 },
  { symbol: "USDJPY", tvSymbol: "FX:USDJPY", name: "USD / JPY", sector: "Asia FX", assetClass: "forex", region: "Japan", price: 152.8, changePct: 0.62, rsi: 54.6, weight: 18 },
  { symbol: "GBPUSD", tvSymbol: "FX:GBPUSD", name: "GBP / USD", sector: "Majors", assetClass: "forex", region: "UK", price: 1.2765, changePct: 0.19, rsi: 51.8, weight: 15 },

  { symbol: "SPY", tvSymbol: "AMEX:SPY", name: "SPDR S&P 500 ETF", sector: "Broad Market", assetClass: "etfs", region: "US", price: 738.9, changePct: 0.71, rsi: 55.0, weight: 20 },
  { symbol: "QQQ", tvSymbol: "NASDAQ:QQQ", name: "Invesco QQQ Trust", sector: "Technology", assetClass: "etfs", region: "US", price: 518.4, changePct: 1.24, rsi: 58.1, weight: 18 },
  { symbol: "EWY", tvSymbol: "AMEX:EWY", name: "iShares MSCI South Korea", sector: "Country ETFs", assetClass: "etfs", region: "South Korea", price: 62.4, changePct: 1.84, rsi: 59.4, weight: 14 },
  { symbol: "GLD", tvSymbol: "AMEX:GLD", name: "SPDR Gold Shares", sector: "Commodities", assetClass: "etfs", region: "All", price: 254.2, changePct: -0.81, rsi: 47.7, weight: 14 },
];

const NEWS_FEED = [
  { id: 1, title: "Crude Oil WTI climbs +4.35% while energy equities and tankers gain across global sessions", source: "Orbistone Wire", time: "10m ago", category: "Commodities" },
  { id: 2, title: "Semiconductor leaders NVDA, SK Hynix (000660), Samsung Electronics (005930), and TSMC (2330) advance", source: "Global Equities", time: "28m ago", category: "Stocks" },
  { id: 3, title: "US 10Y yield eases to 4.24% as global sovereign bond markets price rate paths", source: "Rates Desk", time: "49m ago", category: "Bonds" },
  { id: 4, title: "Bitcoin holds above $96,400 while Solana extends weekly gains", source: "Digital Assets", time: "1h ago", category: "Crypto" },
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

function getFinvizTileColor(changePct: number): string {
  if (changePct >= 3.0) return "bg-[#15803d] hover:bg-[#166534] border-[#050b1a]";
  if (changePct >= 1.5) return "bg-[#16a34a] hover:bg-[#15803d] border-[#050b1a]";
  if (changePct > 0) return "bg-[#1e6f43] hover:bg-[#166534] border-[#050b1a]";
  if (changePct === 0) return "bg-slate-700 hover:bg-slate-600 border-[#050b1a]";
  if (changePct > -1.5) return "bg-[#88292f] hover:bg-[#7f1d1d] border-[#050b1a]";
  if (changePct > -3.0) return "bg-[#b91c1c] hover:bg-[#991b1b] border-[#050b1a]";
  return "bg-[#991b1b] hover:bg-[#7f1d1d] border-[#050b1a]";
}

export function MarketsExplorer() {
  const { tText } = useLanguage();

  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [assetClass, setAssetClass] = useState<AssetClass>("stocks");
  const [region, setRegion] = useState<CountryRegion>("All");
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [hoverClass, setHoverClass] = useState<AssetClass>("stocks");
  const [hoverRegion, setHoverRegion] = useState<CountryRegion>("All");
  const [groupBySector, setGroupBySector] = useState<boolean>(false);

  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "KRX:005930",
    "BINANCE:BTCUSDT",
    "TVC:USOIL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarSubTab, setCalendarSubTab] = useState<CalendarSubTab>("economic");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");

  // Calculator states
  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");
  const [pipLots, setPipLots] = useState("1.0");
  const [pipPair, setPipPair] = useState("EUR/USD");
  const [marginPositionUsd, setMarginPositionUsd] = useState("50000");
  const [marginLeverage, setMarginLeverage] = useState("100");
  const [profitSide, setProfitSide] = useState<"buy" | "sell">("buy");
  const [profitOpen, setProfitOpen] = useState("1.0800");
  const [profitClose, setProfitClose] = useState("1.0865");
  const [profitUnits, setProfitUnits] = useState("100000");
  const [pivotHigh, setPivotHigh] = useState("152.40");
  const [pivotLow, setPivotLow] = useState("146.10");
  const [pivotClose, setPivotClose] = useState("148.20");
  const [fibHigh, setFibHigh] = useState("155.00");
  const [fibLow, setFibLow] = useState("120.00");
  const [fibTrend, setFibTrend] = useState<"up" | "down">("up");
  const [compInitial, setCompInitial] = useState("10000");
  const [compMonthly, setCompMonthly] = useState("500");
  const [compRate, setCompRate] = useState("10");
  const [compYears, setCompYears] = useState("10");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPct, setRiskPct] = useState("1.5");
  const [entryPrice, setEntryPrice] = useState("100");
  const [stopLoss, setStopLoss] = useState("95");

  const assetOptions: { id: AssetClass; label: string }[] = [
    { id: "stocks", label: "Stocks" },
    { id: "bonds", label: "Bonds" },
    { id: "indices", label: "Indices" },
    { id: "commodities", label: "Commodities" },
    { id: "crypto", label: "Cryptocurrency" },
    { id: "forex", label: "Currencies" },
    { id: "etfs", label: "ETFs" },
  ];

  const regionOptions: { id: CountryRegion; label: string }[] = [
    { id: "All", label: "All Regions" },
    { id: "US", label: "1. US" },
    { id: "China", label: "2. China" },
    { id: "Japan", label: "3. Japan" },
    { id: "South Korea", label: "4. South Korea" },
    { id: "Taiwan", label: "5. Taiwan" },
    { id: "India", label: "6. India" },
    { id: "UK", label: "7. UK" },
    { id: "Germany", label: "8. Germany" },
    { id: "France", label: "9. France" },
    { id: "Canada", label: "10. Canada" },
    { id: "Others", label: "Others" },
  ];

  const menuPreviewItems = useMemo(() => {
    return MARKET_DATA.filter(
      (m) => m.assetClass === hoverClass && (hoverRegion === "All" || m.region === hoverRegion)
    );
  }, [hoverClass, hoverRegion]);

  const filteredHeatmapTiles = useMemo(() => {
    const matches = MARKET_DATA.filter((tile) => {
      if (tile.assetClass !== assetClass) return false;
      if (region !== "All" && tile.region !== region) return false;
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

    // If a specific country/asset combination has fewer items, include matching region/class peers so the Finviz grid stays full
    if (matches.length > 0) return matches;
    return MARKET_DATA.filter((tile) => tile.assetClass === assetClass);
  }, [assetClass, region, searchQuery]);

  const sectorGroups = useMemo(() => {
    const groups: Record<string, MarketTile[]> = {};
    for (const tile of filteredHeatmapTiles) {
      if (!groups[tile.sector]) groups[tile.sector] = [];
      groups[tile.sector].push(tile);
    }
    return Object.entries(groups);
  }, [filteredHeatmapTiles]);

  const openBigChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setMenuOpen(false);
    setActiveTab("charts");
  };

  const selectAssetImmediately = (ac: AssetClass) => {
    setAssetClass(ac);
    setHoverClass(ac);
    setActiveTab("markets");
  };

  const selectRegionImmediately = (reg: CountryRegion) => {
    setRegion(reg);
    setHoverRegion(reg);
    setActiveTab("markets");
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "watchlist", label: "My Watchlist" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "tools", label: "Tools" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
  ];

  const toolItems: { id: ToolSubTab; label: string }[] = [
    { id: "currency", label: "Currency Converter" },
    { id: "pip", label: "Pip Calculator" },
    { id: "margin", label: "Margin Calculator" },
    { id: "profit", label: "Profit Calculator" },
    { id: "pivot", label: "Pivot Point" },
    { id: "fibonacci", label: "Fibonacci" },
    { id: "compound", label: "Compound Interest" },
    { id: "position", label: "Position Size & Risk" },
  ];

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

  const pH = Number(pivotHigh) || 0,
    pL = Number(pivotLow) || 0,
    pC = Number(pivotClose) || 0;
  const pp = (pH + pL + pC) / 3;
  const r1 = 2 * pp - pL,
    s1 = 2 * pp - pH,
    r2 = pp + (pH - pL),
    s2 = pp - (pH - pL),
    r3 = pH + 2 * (pp - pL),
    s3 = pL - 2 * (pH - pp);

  const fH = Number(fibHigh) || 0,
    fL = Number(fibLow) || 0,
    fDiff = fH - fL;
  const fibLevels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0].map((lvl) => ({
    pct: `${(lvl * 100).toFixed(1)}%`,
    price: fibTrend === "up" ? fH - fDiff * lvl : fL + fDiff * lvl,
  }));

  const futureValue = useMemo(() => {
    const P = Number(compInitial) || 0,
      PMT = Number(compMonthly) || 0,
      r = (Number(compRate) || 0) / 100 / 12,
      n = (Number(compYears) || 0) * 12;
    if (r === 0) return P + PMT * n;
    return P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r);
  }, [compInitial, compMonthly, compRate, compYears]);

  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  return (
    <div className="relative space-y-2">
      {/* Top Bar */}
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-2 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setHoverClass(assetClass);
                setHoverRegion(region);
                setMenuOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                menuOpen || activeTab === "markets"
                  ? "bg-[#0284c7] text-white"
                  : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              <span>{tText("Markets")}</span>
              <span className="text-[10px]">{menuOpen ? "▲" : "▼"}</span>
            </button>

            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-slate-800 text-sky-400"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                {tText(tab.label)}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText("Search ticker or company...")}
            className="w-52 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Vertical 3-Column Cascading Menu when Markets ▼ is pressed */}
      {menuOpen && (
        <div className="absolute left-0 top-12 z-50 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-slate-700 bg-[#0b152e] shadow-2xl md:grid-cols-3">
          <div className="border-b border-slate-800 bg-[#081024] py-2 md:border-b-0 md:border-r">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Assets (Stocks / Bonds)
            </div>
            {assetOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onMouseEnter={() => setHoverClass(opt.id)}
                onClick={() => {
                  selectAssetImmediately(opt.id);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs font-semibold ${
                  hoverClass === opt.id ? "bg-sky-600/20 text-sky-300" : "text-slate-200 hover:bg-slate-800/70"
                }`}
              >
                <span>{tText(opt.label)}</span>
                <span className="text-[10px] text-slate-400">›</span>
              </button>
            ))}
          </div>

          <div className="max-h-72 overflow-y-auto border-b border-slate-800 bg-[#0b152e] py-2 md:border-b-0 md:border-r">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              10 Regions + Others
            </div>
            {regionOptions.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onMouseEnter={() => setHoverRegion(reg.id)}
                onClick={() => {
                  selectRegionImmediately(reg.id);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs ${
                  hoverRegion === reg.id
                    ? "bg-emerald-600/20 font-bold text-emerald-300"
                    : "text-slate-300 hover:bg-slate-800/70"
                }`}
              >
                <span>{tText(reg.label)}</span>
                <span className="text-[10px] text-slate-400">›</span>
              </button>
            ))}
          </div>

          <div className="max-h-72 overflow-y-auto bg-[#0e1a38] py-2">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Tickers ({menuPreviewItems.length})
            </div>
            {menuPreviewItems.map((item) => (
              <button
                key={item.tvSymbol}
                type="button"
                onClick={() => openBigChart(item.tvSymbol)}
                className="flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800"
              >
                <span className="truncate pr-2">
                  <strong className="text-white">{item.symbol}</strong> · {item.name}
                </span>
                <span
                  className={`shrink-0 font-mono text-[11px] font-semibold ${
                    item.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {item.changePct >= 0 ? "+" : ""}
                  {item.changePct.toFixed(2)}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Separated Asset Row & Separated Region Row (Instant Click Filter) */}
      {activeTab === "markets" && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/85 bg-[#091227] px-3 py-2">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Asset:
              </span>
              {assetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectAssetImmediately(opt.id)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    assetClass === opt.id
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                  }`}
                >
                  {tText(opt.label)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 text-[10px] font-bold text-white">
              <span className="rounded bg-[#991b1b] px-1.5 py-0.5">-3%</span>
              <span className="rounded bg-[#b91c1c] px-1.5 py-0.5">-2%</span>
              <span className="rounded bg-[#88292f] px-1.5 py-0.5">-1%</span>
              <span className="rounded bg-slate-700 px-1.5 py-0.5">0%</span>
              <span className="rounded bg-[#1e6f43] px-1.5 py-0.5">+1%</span>
              <span className="rounded bg-[#16a34a] px-1.5 py-0.5">+2%</span>
              <span className="rounded bg-[#15803d] px-1.5 py-0.5">+3%</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/85 bg-[#091227] px-3 py-2">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Region:
              </span>
              {regionOptions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => selectRegionImmediately(reg.id)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    region === reg.id
                      ? "bg-sky-600 text-white"
                      : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                  }`}
                >
                  {tText(reg.label)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setGroupBySector(!groupBySector)}
              className="rounded border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[10px] font-semibold text-slate-200 hover:border-sky-500"
            >
              {groupBySector ? "Grouped Sectors" : "Finviz Map Grid"}
            </button>
          </div>

          {/* Finviz Map Container */}
          <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-2">
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-white">
                {assetOptions.find((a) => a.id === assetClass)?.label} ·{" "}
                {regionOptions.find((r) => r.id === region)?.label} ({filteredHeatmapTiles.length})
              </span>
              <span className="text-[11px] text-slate-400">
                {tText("Click any tile for live chart")}
              </span>
            </div>

            {groupBySector ? (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                {sectorGroups.map(([sectorName, tiles]) => (
                  <div key={sectorName} className="border border-slate-800 bg-[#081024] p-1">
                    <div className="mb-1 flex items-center justify-between px-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-300">
                        {sectorName}
                      </span>
                      <span className="text-[10px] text-slate-500">{tiles.length}</span>
                    </div>
                    <div className="grid auto-rows-[44px] grid-cols-4 gap-0">
                      {tiles.map((tile, i) => {
                        const isMega = i < 2 && tile.weight >= 16;
                        return (
                          <button
                            key={`${tile.tvSymbol}-${i}`}
                            type="button"
                            onClick={() => openBigChart(tile.tvSymbol)}
                            title={`${tile.symbol} · ${tile.name}`}
                            className={`flex flex-col items-center justify-center border px-0.5 text-center leading-none text-white ${
                              isMega ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
                            } ${getFinvizTileColor(tile.changePct)}`}
                          >
                            <span
                              className={`max-w-full truncate font-extrabold ${
                                isMega ? "text-xs" : "text-[10px]"
                              }`}
                            >
                              {tile.symbol}
                            </span>
                            <span
                              className={`mt-0.5 font-bold tabular-nums ${
                                isMega ? "text-[11px]" : "text-[9px]"
                              }`}
                            >
                              {tile.changePct >= 0 ? "+" : ""}
                              {tile.changePct.toFixed(1)}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid auto-rows-[46px] grid-cols-4 gap-0 sm:grid-cols-8 lg:grid-cols-12">
                {filteredHeatmapTiles.map((tile, i) => {
                  const isMega = i < 4 && tile.weight >= 18;
                  return (
                    <button
                      key={`${tile.tvSymbol}-${i}`}
                      type="button"
                      onClick={() => openBigChart(tile.tvSymbol)}
                      title={`${tile.symbol} · ${tile.name}`}
                      className={`flex flex-col items-center justify-center border px-0.5 text-center leading-none text-white ${
                        isMega ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
                      } ${getFinvizTileColor(tile.changePct)}`}
                    >
                      <span
                        className={`max-w-full truncate font-extrabold ${
                          isMega ? "text-sm" : "text-[10px]"
                        }`}
                      >
                        {tile.symbol}
                      </span>
                      <span
                        className={`mt-0.5 font-bold tabular-nums ${
                          isMega ? "text-xs" : "text-[9px]"
                        }`}
                      >
                        {tile.changePct >= 0 ? "+" : ""}
                        {tile.changePct.toFixed(1)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("My Watchlist")} ({watchlist.length})
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((sym) => (
              <div
                key={sym}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => openBigChart(sym)}
                  className="font-bold text-sky-400 hover:underline"
                >
                  {sym}
                </button>
                <button
                  type="button"
                  onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))}
                  className="text-[11px] text-slate-400 hover:text-rose-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "technical" || activeTab === "screener") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {activeTab === "technical" ? tText("Technical Summary") : tText("Stock Screener")} (
            {filteredHeatmapTiles.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Name</th>
                  <th className="py-2">Region</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change %</th>
                  <th className="py-2 text-right">RSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {filteredHeatmapTiles.map((row, i) => (
                  <tr
                    key={`${row.tvSymbol}-${i}`}
                    onClick={() => openBigChart(row.tvSymbol)}
                    className="cursor-pointer hover:bg-slate-800/50"
                  >
                    <td className="py-2 font-bold text-sky-400">{row.symbol}</td>
                    <td className="py-2">{row.name}</td>
                    <td className="py-2 text-slate-400">{row.region}</td>
                    <td className="py-2 text-right font-mono">{row.price.toLocaleString()}</td>
                    <td
                      className={`py-2 text-right font-semibold ${
                        row.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {row.changePct >= 0 ? "+" : ""}
                      {row.changePct.toFixed(2)}%
                    </td>
                    <td className="py-2 text-right font-mono">{row.rsi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {(activeTab === "news" || activeTab === "analysis") && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {NEWS_FEED.map((item) => (
            <Card key={item.id} className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
              <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                <span className="rounded bg-sky-500/15 px-2 py-0.5 font-semibold text-sky-300">
                  {item.category}
                </span>
                <span>{item.source}</span>
                <span>•</span>
                <span>{item.time}</span>
              </div>
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex flex-wrap gap-2">
            {(["economic", "earnings", "dividends", "holidays"] as CalendarSubTab[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCalendarSubTab(c)}
                className={`rounded px-3 py-1 font-semibold capitalize ${
                  calendarSubTab === c ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="text-slate-400">Showing {calendarSubTab} schedule across global markets.</p>
        </Card>
      )}

      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {toolItems.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`rounded px-3 py-1.5 font-semibold ${
                  activeTool === t.id
                    ? "bg-sky-600 text-white"
                    : "bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {tText(t.label)}
              </button>
            ))}
          </div>

          {activeTool === "currency" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={fxAmount}
                  onChange={(e) => setFxAmount(e.target.value)}
                  className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <select
                  value={fxFrom}
                  onChange={(e) => setFxFrom(e.target.value)}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  {Object.keys(FX_RATES_USD).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <span>→</span>
                <select
                  value={fxTo}
                  onChange={(e) => setFxTo(e.target.value)}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  {Object.keys(FX_RATES_USD).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
              </div>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <select
                  value={pipPair}
                  onChange={(e) => setPipPair(e.target.value)}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  <option value="EUR/USD">EUR/USD</option>
                  <option value="GBP/USD">GBP/USD</option>
                  <option value="USD/JPY">USD/JPY</option>
                </select>
                <input
                  type="number"
                  step="0.1"
                  value={pipLots}
                  onChange={(e) => setPipLots(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">
                ${pipValueUsd.toFixed(2)} per pip
              </div>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <input
                  type="number"
                  value={marginPositionUsd}
                  onChange={(e) => setMarginPositionUsd(e.target.value)}
                  className="w-36 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={marginLeverage}
                  onChange={(e) => setMarginLeverage(e.target.value)}
                  className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-sky-400">
                Required Margin: ${requiredMargin.toFixed(2)}
              </div>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <select
                  value={profitSide}
                  onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
                <input
                  type="number"
                  step="0.0001"
                  value={profitOpen}
                  onChange={(e) => setProfitOpen(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={profitClose}
                  onChange={(e) => setProfitClose(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={profitUnits}
                  onChange={(e) => setProfitUnits(e.target.value)}
                  className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">
                P&amp;L: {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)}
              </div>
            </div>
          )}

          {activeTool === "pivot" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={pivotHigh}
                  onChange={(e) => setPivotHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotLow}
                  onChange={(e) => setPivotLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotClose}
                  onChange={(e) => setPivotClose(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-3 text-center font-mono">
                <div>
                  <span className="text-rose-400">S3 </span>
                  {s3.toFixed(2)}
                </div>
                <div>
                  <span className="text-rose-400">S2 </span>
                  {s2.toFixed(2)}
                </div>
                <div>
                  <span className="text-rose-400">S1 </span>
                  {s1.toFixed(2)}
                </div>
                <div>
                  <span className="text-sky-400">PP </span>
                  {pp.toFixed(2)}
                </div>
                <div>
                  <span className="text-emerald-400">R1 </span>
                  {r1.toFixed(2)}
                </div>
                <div>
                  <span className="text-emerald-400">R2 </span>
                  {r2.toFixed(2)}
                </div>
                <div>
                  <span className="text-emerald-400">R3 </span>
                  {r3.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          {activeTool === "fibonacci" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={fibHigh}
                  onChange={(e) => setFibHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={fibLow}
                  onChange={(e) => setFibLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <select
                  value={fibTrend}
                  onChange={(e) => setFibTrend(e.target.value as "up" | "down")}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  <option value="up">Uptrend</option>
                  <option value="down">Downtrend</option>
                </select>
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-3 text-center font-mono">
                {fibLevels.map((f) => (
                  <div key={f.pct}>
                    <div className="text-slate-400">{f.pct}</div>
                    <div className="text-sky-400">{f.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === "compound" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={compInitial}
                  onChange={(e) => setCompInitial(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={compMonthly}
                  onChange={(e) => setCompMonthly(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={compRate}
                  onChange={(e) => setCompRate(e.target.value)}
                  className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={compYears}
                  onChange={(e) => setCompYears(e.target.value)}
                  className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">
                Future Value: ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            </div>
          )}

          {activeTool === "position" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={accountSize}
                  onChange={(e) => setAccountSize(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  step="0.1"
                  value={riskPct}
                  onChange={(e) => setRiskPct(e.target.value)}
                  className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">
                Risk: ${riskDollars.toFixed(2)} · Size: {positionShares} shares
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
