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

type IndexId =
  | "US500"
  | "NDX100"
  | "US30"
  | "FTSE100"
  | "DAX40"
  | "CAC40"
  | "KOSPI200"
  | "NI225"
  | "HSI"
  | "TAIEX"
  | "NIFTY50"
  | "TSX60";

type CountryCode =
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
  | "Canada";

type ToolSubTab =
  | "currency"
  | "pip"
  | "margin"
  | "profit"
  | "pivot"
  | "fibonacci"
  | "compound"
  | "position";

interface StockItem {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  country: Exclude<CountryCode, "All">;
  indexes: IndexId[];
  price: number;
  change1d: number;
  change1w: number;
  change1m: number;
  rsi: number;
  weight: number;
}

interface CalendarRow {
  date: string;
  time: string;
  event: string;
  impact: "High" | "Medium";
  forecast: string;
  previous: string;
}

interface NewsRow {
  id: string;
  title: string;
  source: string;
  time: string;
  summary: string;
}

const INDEX_OPTIONS: { id: IndexId; label: string; region: string }[] = [
  { id: "US500", label: "US 500", region: "United States" },
  { id: "NDX100", label: "Nasdaq 100", region: "United States" },
  { id: "US30", label: "US 30", region: "United States" },
  { id: "FTSE100", label: "FTSE 100", region: "United Kingdom" },
  { id: "DAX40", label: "DAX", region: "Germany" },
  { id: "CAC40", label: "CAC 40", region: "France" },
  { id: "KOSPI200", label: "KOSPI 200", region: "South Korea" },
  { id: "NI225", label: "Nikkei 225", region: "Japan" },
  { id: "HSI", label: "Hang Seng", region: "China / HK" },
  { id: "TAIEX", label: "TAIEX", region: "Taiwan" },
  { id: "NIFTY50", label: "Nifty 50", region: "India" },
  { id: "TSX60", label: "S&P/TSX 60", region: "Canada" },
];

const COUNTRY_LIST: Exclude<CountryCode, "All">[] = [
  "US",
  "China",
  "Japan",
  "South Korea",
  "Taiwan",
  "India",
  "UK",
  "Germany",
  "France",
  "Canada",
];

const STOCK_UNIVERSE: StockItem[] = [
  // Technology
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 148.2, change1d: 3.85, change1w: 7.4, change1m: 14.2, rsi: 68.4, weight: 22 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple", sector: "Technology", country: "US", indexes: ["US500", "NDX100", "US30"], price: 236.4, change1d: 1.42, change1w: 2.8, change1m: 5.1, rsi: 55.2, weight: 22 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft", sector: "Technology", country: "US", indexes: ["US500", "NDX100", "US30"], price: 442.1, change1d: -2.29, change1w: -1.1, change1m: 3.4, rsi: 52.1, weight: 21 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 184.6, change1d: 4.02, change1w: 8.1, change1m: 15.6, rsi: 66.2, weight: 17 },
  { symbol: "ORCL", tvSymbol: "NYSE:ORCL", name: "Oracle", sector: "Technology", country: "US", indexes: ["US500"], price: 188.4, change1d: 2.12, change1w: 4.5, change1m: 9.8, rsi: 61.3, weight: 15 },
  { symbol: "CRM", tvSymbol: "NYSE:CRM", name: "Salesforce", sector: "Technology", country: "US", indexes: ["US500", "US30"], price: 328.5, change1d: 1.76, change1w: 3.2, change1m: 7.4, rsi: 59.4, weight: 14 },
  { symbol: "ADBE", tvSymbol: "NASDAQ:ADBE", name: "Adobe", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 518.2, change1d: -0.84, change1w: -2.0, change1m: 1.2, rsi: 47.6, weight: 13 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "AMD", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 142.8, change1d: 8.53, change1w: 11.2, change1m: 6.5, rsi: 64.1, weight: 15 },
  { symbol: "INTC", tvSymbol: "NASDAQ:INTC", name: "Intel", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 24.6, change1d: -1.3, change1w: -4.2, change1m: -9.1, rsi: 41.8, weight: 12 },
  { symbol: "PLTR", tvSymbol: "NASDAQ:PLTR", name: "Palantir", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 66.8, change1d: 8.13, change1w: 14.6, change1m: 28.0, rsi: 72.1, weight: 14 },
  { symbol: "MU", tvSymbol: "NASDAQ:MU", name: "Micron", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 108.4, change1d: 6.37, change1w: 9.4, change1m: 12.1, rsi: 63.8, weight: 13 },
  { symbol: "QCOM", tvSymbol: "NASDAQ:QCOM", name: "Qualcomm", sector: "Technology", country: "US", indexes: ["US500", "NDX100"], price: 168.5, change1d: 1.25, change1w: 2.4, change1m: 4.8, rsi: 55.9, weight: 12 },
  { symbol: "CSCO", tvSymbol: "NASDAQ:CSCO", name: "Cisco", sector: "Technology", country: "US", indexes: ["US500", "NDX100", "US30"], price: 58.9, change1d: 0.64, change1w: 1.9, change1m: 6.2, rsi: 54.3, weight: 12 },
  { symbol: "IBM", tvSymbol: "NYSE:IBM", name: "IBM", sector: "Technology", country: "US", indexes: ["US500", "US30"], price: 224.1, change1d: 0.92, change1w: 2.1, change1m: 5.5, rsi: 56.1, weight: 12 },
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Elec", sector: "Technology", country: "South Korea", indexes: ["KOSPI200"], price: 58400, change1d: 2.45, change1w: 4.1, change1m: 3.8, rsi: 62.1, weight: 20 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Technology", country: "South Korea", indexes: ["KOSPI200"], price: 194500, change1d: 4.1, change1w: 7.8, change1m: 11.4, rsi: 68.9, weight: 18 },
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Technology", country: "Taiwan", indexes: ["TAIEX"], price: 1065, change1d: 3.2, change1w: 5.6, change1m: 10.2, rsi: 65.4, weight: 21 },
  { symbol: "2454", tvSymbol: "TWSE:2454", name: "MediaTek", sector: "Technology", country: "Taiwan", indexes: ["TAIEX"], price: 1310, change1d: 2.12, change1w: 3.9, change1m: 7.5, rsi: 60.6, weight: 14 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Technology", country: "Japan", indexes: ["NI225"], price: 24650, change1d: 3.45, change1w: 6.2, change1m: 9.1, rsi: 66.8, weight: 16 },
  { symbol: "6758", tvSymbol: "TSE:6758", name: "Sony Group", sector: "Technology", country: "Japan", indexes: ["NI225"], price: 3120, change1d: 2.38, change1w: 4.0, change1m: 8.2, rsi: 61.9, weight: 15 },
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Technology", country: "Germany", indexes: ["DAX40"], price: 228.9, change1d: 1.74, change1w: 3.1, change1m: 6.7, rsi: 59.3, weight: 18 },
  { symbol: "TCS", tvSymbol: "NSE:TCS", name: "TCS", sector: "Technology", country: "India", indexes: ["NIFTY50"], price: 4268, change1d: 1.82, change1w: 2.9, change1m: 5.4, rsi: 59.6, weight: 16 },
  { symbol: "INFY", tvSymbol: "NSE:INFY", name: "Infosys", sector: "Technology", country: "India", indexes: ["NIFTY50"], price: 1884, change1d: 2.15, change1w: 3.6, change1m: 6.9, rsi: 61.2, weight: 14 },
  { symbol: "SHOP", tvSymbol: "NASDAQ:SHOP", name: "Shopify", sector: "Technology", country: "Canada", indexes: ["TSX60"], price: 140.89, change1d: 2.94, change1w: 5.4, change1m: 12.8, rsi: 64.2, weight: 16 },

  // Consumer Cyclical
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "NDX100", "US30"], price: 214.8, change1d: 0.63, change1w: 2.4, change1m: 7.8, rsi: 61.8, weight: 21 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "NDX100"], price: 342.9, change1d: 2.14, change1w: 6.1, change1m: 18.4, rsi: 58.5, weight: 20 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "US30"], price: 416.5, change1d: -0.94, change1w: -1.5, change1m: 2.1, rsi: 48.2, weight: 14 },
  { symbol: "MCD", tvSymbol: "NYSE:MCD", name: "McDonald's", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "US30"], price: 294.2, change1d: 0.62, change1w: 1.1, change1m: 2.8, rsi: 54.4, weight: 13 },
  { symbol: "NKE", tvSymbol: "NYSE:NKE", name: "NIKE", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "US30"], price: 78.4, change1d: -1.34, change1w: -2.9, change1m: -5.4, rsi: 45.9, weight: 12 },
  { symbol: "BKNG", tvSymbol: "NASDAQ:BKNG", name: "Booking", sector: "Consumer Cyclical", country: "US", indexes: ["US500", "NDX100"], price: 5120, change1d: 1.08, change1w: 2.2, change1m: 6.1, rsi: 57.1, weight: 12 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba", sector: "Consumer Cyclical", country: "China", indexes: ["HSI"], price: 89.4, change1d: -2.18, change1w: -3.5, change1m: -4.2, rsi: 42.6, weight: 16 },
  { symbol: "1211", tvSymbol: "HKEX:1211", name: "BYD", sector: "Consumer Cyclical", country: "China", indexes: ["HSI"], price: 276.8, change1d: 1.92, change1w: 3.4, change1m: 5.8, rsi: 59.8, weight: 14 },
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota", sector: "Consumer Cyclical", country: "Japan", indexes: ["NI225"], price: 2745, change1d: 1.65, change1w: 2.9, change1m: 4.6, rsi: 58.6, weight: 18 },
  { symbol: "005380", tvSymbol: "KRX:005380", name: "Hyundai Motor", sector: "Consumer Cyclical", country: "South Korea", indexes: ["KOSPI200"], price: 218500, change1d: 1.35, change1w: 2.1, change1m: 1.9, rsi: 57.6, weight: 14 },
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH", sector: "Consumer Cyclical", country: "France", indexes: ["CAC40"], price: 618.4, change1d: -0.88, change1w: -1.9, change1m: -3.1, rsi: 47.0, weight: 18 },

  // Communication Services
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet", sector: "Communication", country: "US", indexes: ["US500", "NDX100"], price: 182.5, change1d: 1.53, change1w: 3.0, change1m: 5.9, rsi: 56.4, weight: 20 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", country: "US", indexes: ["US500", "NDX100"], price: 598.3, change1d: 2.75, change1w: 4.8, change1m: 8.2, rsi: 63.4, weight: 19 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix", sector: "Communication", country: "US", indexes: ["US500", "NDX100"], price: 892.0, change1d: 2.34, change1w: 5.2, change1m: 11.5, rsi: 62.0, weight: 14 },
  { symbol: "DIS", tvSymbol: "NYSE:DIS", name: "Disney", sector: "Communication", country: "US", indexes: ["US500", "US30"], price: 114.6, change1d: 1.18, change1w: 2.5, change1m: 6.4, rsi: 56.8, weight: 13 },
  { symbol: "TMUS", tvSymbol: "NASDAQ:TMUS", name: "T-Mobile", sector: "Communication", country: "US", indexes: ["US500", "NDX100"], price: 242.8, change1d: 0.74, change1w: 1.6, change1m: 4.1, rsi: 55.2, weight: 12 },
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent", sector: "Communication", country: "China", indexes: ["HSI"], price: 418.2, change1d: -1.45, change1w: -2.2, change1m: 1.4, rsi: 45.2, weight: 18 },
  { symbol: "035420", tvSymbol: "KRX:035420", name: "NAVER", sector: "Communication", country: "South Korea", indexes: ["KOSPI200"], price: 192400, change1d: 1.24, change1w: 2.8, change1m: 4.5, rsi: 57.2, weight: 13 },

  // Financials
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan", sector: "Financials", country: "US", indexes: ["US500", "US30"], price: 246.7, change1d: 0.67, change1w: 2.1, change1m: 6.8, rsi: 57.5, weight: 18 },
  { symbol: "BAC", tvSymbol: "NYSE:BAC", name: "Bank of America", sector: "Financials", country: "US", indexes: ["US500"], price: 46.8, change1d: 0.2, change1w: 1.5, change1m: 5.2, rsi: 58.9, weight: 15 },
  { symbol: "MS", tvSymbol: "NYSE:MS", name: "Morgan Stanley", sector: "Financials", country: "US", indexes: ["US500"], price: 132.4, change1d: 1.94, change1w: 3.8, change1m: 8.6, rsi: 60.4, weight: 13 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa", sector: "Financials", country: "US", indexes: ["US500", "US30"], price: 312.4, change1d: -0.66, change1w: 0.8, change1m: 3.4, rsi: 53.9, weight: 15 },
  { symbol: "MA", tvSymbol: "NYSE:MA", name: "Mastercard", sector: "Financials", country: "US", indexes: ["US500"], price: 528.0, change1d: 0.01, change1w: 1.2, change1m: 4.0, rsi: 55.4, weight: 14 },
  { symbol: "GS", tvSymbol: "NYSE:GS", name: "Goldman Sachs", sector: "Financials", country: "US", indexes: ["US500", "US30"], price: 598.0, change1d: 2.28, change1w: 4.4, change1m: 9.1, rsi: 61.7, weight: 13 },
  { symbol: "BRK.B", tvSymbol: "NYSE:BRK.B", name: "Berkshire B", sector: "Financials", country: "US", indexes: ["US500"], price: 478.2, change1d: 0.24, change1w: 1.0, change1m: 3.1, rsi: 54.8, weight: 17 },
  { symbol: "BX", tvSymbol: "NYSE:BX", name: "Blackstone", sector: "Financials", country: "US", indexes: ["US500"], price: 186.4, change1d: -0.12, change1w: 1.8, change1m: 7.2, rsi: 56.2, weight: 12 },
  { symbol: "HSBA", tvSymbol: "LSE:HSBA", name: "HSBC", sector: "Financials", country: "UK", indexes: ["FTSE100"], price: 742, change1d: 0.65, change1w: 1.4, change1m: 3.8, rsi: 54.1, weight: 15 },
  { symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank CA", sector: "Financials", country: "Canada", indexes: ["TSX60"], price: 174.2, change1d: 0.85, change1w: 1.9, change1m: 4.6, rsi: 55.4, weight: 17 },
  { symbol: "HDFCBANK", tvSymbol: "NSE:HDFCBANK", name: "HDFC Bank", sector: "Financials", country: "India", indexes: ["NIFTY50"], price: 1794.5, change1d: 0.94, change1w: 2.0, change1m: 4.1, rsi: 55.8, weight: 15 },

  // Healthcare
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly", sector: "Healthcare", country: "US", indexes: ["US500"], price: 812.0, change1d: -0.86, change1w: -2.4, change1m: -5.8, rsi: 46.5, weight: 18 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth", sector: "Healthcare", country: "US", indexes: ["US500", "US30"], price: 589.1, change1d: -1.65, change1w: -3.1, change1m: 1.2, rsi: 44.1, weight: 16 },
  { symbol: "JNJ", tvSymbol: "NYSE:JNJ", name: "Johnson & Johnson", sector: "Healthcare", country: "US", indexes: ["US500", "US30"], price: 156.4, change1d: -1.68, change1w: -2.0, change1m: -1.4, rsi: 48.7, weight: 15 },
  { symbol: "ABBV", tvSymbol: "NYSE:ABBV", name: "AbbVie", sector: "Healthcare", country: "US", indexes: ["US500"], price: 194.2, change1d: 0.42, change1w: 1.3, change1m: 3.6, rsi: 54.1, weight: 14 },
  { symbol: "MRK", tvSymbol: "NYSE:MRK", name: "Merck", sector: "Healthcare", country: "US", indexes: ["US500", "US30"], price: 104.8, change1d: -0.36, change1w: -0.9, change1m: -2.1, rsi: 49.0, weight: 13 },
  { symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca", sector: "Healthcare", country: "UK", indexes: ["FTSE100"], price: 10640, change1d: 0.72, change1w: 1.6, change1m: 2.9, rsi: 54.5, weight: 17 },
  { symbol: "SAN", tvSymbol: "EURONEXT:SAN", name: "Sanofi", sector: "Healthcare", country: "France", indexes: ["CAC40"], price: 94.2, change1d: 0.56, change1w: 1.1, change1m: 2.4, rsi: 53.7, weight: 13 },

  // Consumer Non-Cyclicals & Energy & Industrials
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart", sector: "Consumer Non-Cyclicals", country: "US", indexes: ["US500", "US30"], price: 91.4, change1d: -2.2, change1w: 1.4, change1m: 7.5, rsi: 56.5, weight: 16 },
  { symbol: "COST", tvSymbol: "NASDAQ:COST", name: "Costco", sector: "Consumer Non-Cyclicals", country: "US", indexes: ["US500", "NDX100"], price: 948.2, change1d: -0.49, change1w: 1.2, change1m: 5.1, rsi: 57.9, weight: 15 },
  { symbol: "KO", tvSymbol: "NYSE:KO", name: "Coca-Cola", sector: "Consumer Non-Cyclicals", country: "US", indexes: ["US500", "US30"], price: 64.2, change1d: -1.45, change1w: -1.8, change1m: -2.6, rsi: 46.8, weight: 14 },
  { symbol: "PG", tvSymbol: "NYSE:PG", name: "Procter & Gamble", sector: "Consumer Non-Cyclicals", country: "US", indexes: ["US500", "US30"], price: 168.9, change1d: -0.72, change1w: -0.5, change1m: 0.9, rsi: 50.2, weight: 14 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil", sector: "Energy", country: "US", indexes: ["US500"], price: 121.6, change1d: 3.12, change1w: 4.6, change1m: 5.8, rsi: 64.9, weight: 16 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron", sector: "Energy", country: "US", indexes: ["US500", "US30"], price: 162.4, change1d: 0.76, change1w: 2.1, change1m: 3.9, rsi: 58.2, weight: 14 },
  { symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell", sector: "Energy", country: "UK", indexes: ["FTSE100"], price: 2610, change1d: 2.15, change1w: 3.8, change1m: 5.2, rsi: 60.9, weight: 15 },
  { symbol: "TTE", tvSymbol: "EURONEXT:TTE", name: "TotalEnergies", sector: "Energy", country: "France", indexes: ["CAC40"], price: 56.8, change1d: 1.95, change1w: 3.2, change1m: 4.7, rsi: 59.9, weight: 14 },
  { symbol: "ENB", tvSymbol: "TSX:ENB", name: "Enbridge", sector: "Energy", country: "Canada", indexes: ["TSX60"], price: 59.8, change1d: 1.45, change1w: 2.4, change1m: 4.1, rsi: 58.0, weight: 13 },
  { symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance", sector: "Energy", country: "India", indexes: ["NIFTY50"], price: 1292.4, change1d: 1.45, change1w: 2.6, change1m: 4.9, rsi: 58.1, weight: 16 },
  { symbol: "GE", tvSymbol: "NYSE:GE", name: "GE Aerospace", sector: "Industrials", country: "US", indexes: ["US500"], price: 184.2, change1d: 1.5, change1w: 3.4, change1m: 7.8, rsi: 60.8, weight: 15 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar", sector: "Industrials", country: "US", indexes: ["US500", "US30"], price: 398.7, change1d: 1.29, change1w: 2.5, change1m: 5.4, rsi: 57.6, weight: 14 },
  { symbol: "HON", tvSymbol: "NASDAQ:HON", name: "Honeywell", sector: "Industrials", country: "US", indexes: ["US500", "NDX100"], price: 228.4, change1d: 0.47, change1w: 1.1, change1m: 3.2, rsi: 53.8, weight: 13 },
  { symbol: "SIE", tvSymbol: "XETR:SIE", name: "Siemens", sector: "Industrials", country: "Germany", indexes: ["DAX40"], price: 189.2, change1d: 0.92, change1w: 2.0, change1m: 4.4, rsi: 55.6, weight: 14 },
  { symbol: "GEV", tvSymbol: "NYSE:GEV", name: "GE Vernova", sector: "Utilities", country: "US", indexes: ["US500"], price: 334.0, change1d: 3.32, change1w: 6.8, change1m: 14.5, rsi: 67.2, weight: 14 },
  { symbol: "PLD", tvSymbol: "NYSE:PLD", name: "Prologis", sector: "Real Estate", country: "US", indexes: ["US500"], price: 112.4, change1d: 0.54, change1w: 1.3, change1m: 2.7, rsi: 53.1, weight: 13 },
  { symbol: "LIN", tvSymbol: "NYSE:LIN", name: "Linde", sector: "Basic Materials", country: "US", indexes: ["US500"], price: 468.2, change1d: 0.68, change1w: 1.5, change1m: 3.8, rsi: 54.6, weight: 14 },
];

const COUNTRY_CALENDAR_DATA: Record<Exclude<CountryCode, "All">, CalendarRow[]> = {
  US: [
    { date: "Dec 04", time: "22:30 KST", event: "Non-Farm Payrolls (NFP)", impact: "High", forecast: "+185K", previous: "+162K" },
    { date: "Dec 10", time: "22:30 KST", event: "US CPI Inflation (YoY)", impact: "High", forecast: "2.7%", previous: "2.6%" },
    { date: "Dec 11", time: "04:00 KST", event: "FOMC Interest Rate Decision", impact: "High", forecast: "4.50%", previous: "4.75%" },
    { date: "Dec 18", time: "22:30 KST", event: "US Q3 GDP (QoQ)", impact: "Medium", forecast: "2.8%", previous: "2.8%" },
  ],
  China: [
    { date: "Dec 03", time: "10:45 KST", event: "Caixin Services PMI", impact: "High", forecast: "52.4", previous: "52.0" },
    { date: "Dec 09", time: "10:30 KST", event: "China CPI Inflation (YoY)", impact: "High", forecast: "0.5%", previous: "0.3%" },
    { date: "Dec 15", time: "11:00 KST", event: "Industrial Production (YoY)", impact: "High", forecast: "5.4%", previous: "5.3%" },
    { date: "Dec 20", time: "10:15 KST", event: "Loan Prime Rate (LPR 1Y)", impact: "Medium", forecast: "3.10%", previous: "3.10%" },
  ],
  Japan: [
    { date: "Dec 08", time: "08:50 KST", event: "Japan Q3 GDP (QoQ)", impact: "High", forecast: "0.3%", previous: "0.2%" },
    { date: "Dec 19", time: "12:00 KST", event: "Bank of Japan Rate Decision", impact: "High", forecast: "0.25%", previous: "0.25%" },
    { date: "Dec 20", time: "08:30 KST", event: "National Core CPI (YoY)", impact: "High", forecast: "2.4%", previous: "2.3%" },
  ],
  "South Korea": [
    { date: "Dec 03", time: "08:00 KST", event: "South Korea GDP (QoQ)", impact: "High", forecast: "0.2%", previous: "0.1%" },
    { date: "Dec 05", time: "08:00 KST", event: "CPI Inflation (YoY)", impact: "High", forecast: "1.6%", previous: "1.3%" },
    { date: "Jan 16", time: "09:00 KST", event: "Bank of Korea Base Rate", impact: "High", forecast: "3.00%", previous: "3.25%" },
  ],
  Taiwan: [
    { date: "Dec 05", time: "17:00 KST", event: "Export Orders (YoY)", impact: "High", forecast: "+8.5%", previous: "+4.9%" },
    { date: "Dec 07", time: "17:00 KST", event: "CPI Inflation (YoY)", impact: "Medium", forecast: "1.9%", previous: "1.7%" },
    { date: "Dec 19", time: "16:00 KST", event: "CBC Rate Decision", impact: "High", forecast: "2.00%", previous: "2.00%" },
  ],
  India: [
    { date: "Dec 06", time: "13:30 KST", event: "RBI Repo Rate Decision", impact: "High", forecast: "6.50%", previous: "6.50%" },
    { date: "Dec 12", time: "21:00 KST", event: "India CPI Inflation (YoY)", impact: "High", forecast: "5.5%", previous: "6.2%" },
    { date: "Dec 12", time: "21:00 KST", event: "Industrial Production (YoY)", impact: "Medium", forecast: "3.4%", previous: "3.1%" },
  ],
  UK: [
    { date: "Dec 13", time: "16:00 KST", event: "Monthly GDP (MoM)", impact: "High", forecast: "0.2%", previous: "-0.1%" },
    { date: "Dec 18", time: "16:00 KST", event: "UK CPI Inflation (YoY)", impact: "High", forecast: "2.4%", previous: "2.3%" },
    { date: "Dec 19", time: "21:00 KST", event: "Bank of England Bank Rate", impact: "High", forecast: "4.75%", previous: "4.75%" },
  ],
  Germany: [
    { date: "Dec 06", time: "16:00 KST", event: "Industrial Production (MoM)", impact: "High", forecast: "-0.8%", previous: "-2.5%" },
    { date: "Dec 11", time: "16:00 KST", event: "Germany CPI (YoY)", impact: "High", forecast: "2.2%", previous: "2.0%" },
    { date: "Dec 12", time: "22:15 KST", event: "ECB Deposit Rate", impact: "High", forecast: "3.00%", previous: "3.25%" },
  ],
  France: [
    { date: "Dec 06", time: "16:45 KST", event: "Trade Balance", impact: "Medium", forecast: "-6.4B", previous: "-6.8B" },
    { date: "Dec 11", time: "16:45 KST", event: "France CPI (YoY)", impact: "High", forecast: "1.4%", previous: "1.2%" },
    { date: "Dec 12", time: "22:15 KST", event: "ECB Rate Decision", impact: "High", forecast: "3.00%", previous: "3.25%" },
  ],
  Canada: [
    { date: "Dec 06", time: "22:30 KST", event: "Employment & Jobless Rate", impact: "High", forecast: "6.5%", previous: "6.5%" },
    { date: "Dec 11", time: "23:45 KST", event: "Bank of Canada Policy Rate", impact: "High", forecast: "3.25%", previous: "3.75%" },
    { date: "Dec 17", time: "22:30 KST", event: "Canada CPI (YoY)", impact: "High", forecast: "1.9%", previous: "2.0%" },
  ],
};

const COUNTRY_NEWS_DATA: Record<Exclude<CountryCode, "All">, NewsRow[]> = {
  US: [
    { id: "us-1", title: "US 500 & Nasdaq 100 see rotation across AI chips, cloud software, and financials", source: "US Markets", time: "12m ago", summary: "NVDA, AVGO, AMD, and PLTR draw volume ahead of key payrolls and inflation prints." },
    { id: "us-2", title: "Treasury yields steady as markets price upcoming FOMC policy path", source: "Rates Desk", time: "38m ago", summary: "Short and long duration curves adjust alongside incoming labor data." },
  ],
  China: [
    { id: "cn-1", title: "Hang Seng tech and consumer names weigh stimulus and PMI readings", source: "Asia Desk", time: "21m ago", summary: "Tencent (0700), Alibaba (9988), BYD (1211), and Xiaomi (1810) remain active." },
  ],
  Japan: [
    { id: "jp-1", title: "Nikkei 225 exporters and chip equipment makers stay in focus", source: "Tokyo Desk", time: "34m ago", summary: "Tokyo Electron (8035), Sony (6758), and Toyota (7203) track Yen and GDP expectations." },
  ],
  "South Korea": [
    { id: "kr-1", title: "KOSPI 200 memory leaders SK Hynix and Samsung Electronics hold momentum", source: "Seoul Desk", time: "18m ago", summary: "HBM demand and export figures guide large-cap semiconductor positioning." },
  ],
  Taiwan: [
    { id: "tw-1", title: "TAIEX foundry and semiconductor supply chain track global AI capex", source: "Taipei Desk", time: "27m ago", summary: "TSMC (2330) and MediaTek (2454) anchor index breadth." },
  ],
  India: [
    { id: "in-1", title: "Nifty 50 banks, IT services, and energy majors watch RBI guidance", source: "Mumbai Desk", time: "44m ago", summary: "Reliance, TCS, Infosys, and HDFC Bank lead large-cap flows." },
  ],
  UK: [
    { id: "uk-1", title: "FTSE 100 energy, banking, and pharma giants balance sterling moves", source: "London Desk", time: "52m ago", summary: "Shell, HSBC, and AstraZeneca anchor benchmark activity." },
  ],
  Germany: [
    { id: "de-1", title: "DAX enterprise software and industrials monitor Eurozone growth", source: "Frankfurt Desk", time: "1h ago", summary: "SAP and Siemens lead large-cap sentiment." },
  ],
  France: [
    { id: "fr-1", title: "CAC 40 luxury and energy names react to domestic demand and oil prices", source: "Paris Desk", time: "1h ago", summary: "LVMH, TotalEnergies, and Sanofi drive index direction." },
  ],
  Canada: [
    { id: "ca-1", title: "S&P/TSX 60 financials, energy pipelines, and tech track BoC rate path", source: "Toronto Desk", time: "1h ago", summary: "Royal Bank, Enbridge, and Shopify remain in focus." },
  ],
};

const FX_RATES_USD: Record<string, number> = {
  USD: 1,
  KRW: 1384.5,
  EUR: 0.9223,
  JPY: 152.8,
  GBP: 0.7834,
  UZS: 12850.0,
  CNY: 7.241,
};

function getTileColor(pct: number): string {
  if (pct >= 3.0) return "bg-[#15803d] hover:bg-[#166534] border-[#050b1a]";
  if (pct >= 1.5) return "bg-[#16a34a] hover:bg-[#15803d] border-[#050b1a]";
  if (pct > 0) return "bg-[#1e6f43] hover:bg-[#166534] border-[#050b1a]";
  if (pct === 0) return "bg-slate-700 hover:bg-slate-600 border-[#050b1a]";
  if (pct > -1.5) return "bg-[#88292f] hover:bg-[#7f1d1d] border-[#050b1a]";
  if (pct > -3.0) return "bg-[#b91c1c] hover:bg-[#991b1b] border-[#050b1a]";
  return "bg-[#991b1b] hover:bg-[#7f1d1d] border-[#050b1a]";
}

export function MarketsExplorer() {
  const { tText } = useLanguage();

  // Defaults to "markets" with "US500" selected automatically
  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [selectedIndex, setSelectedIndex] = useState<IndexId>("US500");
  const [indexDropdownOpen, setIndexDropdownOpen] = useState<boolean>(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>("All");
  const [perfHorizon, setPerfHorizon] = useState<"1d" | "1w" | "1m">("1d");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [showLogoBadge, setShowLogoBadge] = useState<boolean>(true);

  // Calendar & News: null until user chooses a country
  const [calendarCountry, setCalendarCountry] = useState<Exclude<CountryCode, "All"> | null>(null);
  const [newsCountry, setNewsCountry] = useState<Exclude<CountryCode, "All"> | null>(null);

  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "KRX:005930",
    "TWSE:2330",
    "NASDAQ:AAPL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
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

  const getPct = (s: StockItem) =>
    perfHorizon === "1d" ? s.change1d : perfHorizon === "1w" ? s.change1w : s.change1m;

  const filteredStocks = useMemo(() => {
    const inIndex = STOCK_UNIVERSE.filter((s) => s.indexes.includes(selectedIndex));
    const basePool = inIndex.length > 0 ? inIndex : STOCK_UNIVERSE;

    const filtered = basePool.filter((s) => {
      if (selectedCountry !== "All" && s.country !== selectedCountry) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.symbol.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.sector.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (filtered.length > 0) return filtered;
    return STOCK_UNIVERSE.filter(
      (s) => selectedCountry === "All" || s.country === selectedCountry
    );
  }, [selectedIndex, selectedCountry, searchQuery]);

  const sectorBuckets = useMemo(() => {
    const map: Record<string, StockItem[]> = {};
    for (const s of filteredStocks) {
      if (!map[s.sector]) map[s.sector] = [];
      map[s.sector].push(s);
    }
    return Object.entries(map);
  }, [filteredStocks]);

  const openChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setIndexDropdownOpen(false);
    setActiveTab("charts");
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Heat Map" },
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

  const activeIndexMeta = INDEX_OPTIONS.find((x) => x.id === selectedIndex)!;

  return (
    <div className="relative space-y-2">
      {/* Top Tab Bar */}
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-2 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setIndexDropdownOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#0284c7] text-white"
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

      {/* Heat Map Tab: Defaults to US 500 with Index Selector Dropdown + Controls */}
      {activeTab === "markets" && (
        <div className="relative space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/85 bg-[#091227] px-3 py-2">
            {/* Index Selector Dropdown (Defaults to US 500) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIndexDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060e21] px-3.5 py-1.5 text-xs font-extrabold text-white hover:border-sky-500"
              >
                <span>{activeIndexMeta.label}</span>
                <span className="text-[10px] text-slate-400">
                  {indexDropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {indexDropdownOpen && (
                <div className="absolute left-0 top-10 z-50 max-h-80 w-60 overflow-y-auto rounded-xl border border-slate-700 bg-[#0b152e] py-1 shadow-2xl">
                  {INDEX_OPTIONS.map((idx) => (
                    <button
                      key={idx.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx.id);
                        setIndexDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition ${
                        selectedIndex === idx.id
                          ? "bg-sky-600/25 font-bold text-sky-300"
                          : "text-slate-200 hover:bg-slate-800"
                      }`}
                    >
                      <span>{idx.label}</span>
                      <span className="text-[10px] text-slate-400">{idx.region}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filter & View Controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={perfHorizon}
                onChange={(e) => setPerfHorizon(e.target.value as "1d" | "1w" | "1m")}
                className="rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1.5 text-xs font-semibold text-slate-200"
              >
                <option value="1d">Performance 1D</option>
                <option value="1w">Performance 1W</option>
                <option value="1m">Performance 1M</option>
              </select>

              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value as CountryCode)}
                className="rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1.5 text-xs font-semibold text-slate-200"
              >
                <option value="All">All Countries</option>
                {COUNTRY_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-500"
              >
                {groupBySector ? "Group by sector ✓" : "Flat matrix"}
              </button>

              <button
                type="button"
                onClick={() => setShowLogoBadge(!showLogoBadge)}
                className="rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-sky-500"
              >
                {showLogoBadge ? "Badge on" : "Ticker only"}
              </button>
            </div>
          </div>

          {/* Stock Heat Map Grid */}
          <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
              <span className="font-bold text-white">
                {activeIndexMeta.label} · {selectedCountry === "All" ? activeIndexMeta.region : selectedCountry} ({filteredStocks.length} stocks)
              </span>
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

            {groupBySector ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {sectorBuckets.map(([sectorName, items]) => {
                  const avgPct =
                    items.reduce((acc, cur) => acc + getPct(cur), 0) / Math.max(items.length, 1);
                  return (
                    <div key={sectorName} className="border border-slate-800 bg-[#081024] p-1">
                      <div className="mb-1 flex items-center justify-between px-1">
                        <span className="text-[10px] font-extrabold text-slate-200">
                          {sectorName} &gt;
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            avgPct >= 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {avgPct >= 0 ? "+" : ""}
                          {avgPct.toFixed(2)}%
                        </span>
                      </div>
                      <div className="grid auto-rows-[52px] grid-cols-3 gap-0">
                        {items.map((item, idx) => {
                          const pct = getPct(item);
                          const isHero = idx < 2 && item.weight >= 18;
                          return (
                            <button
                              key={`${item.tvSymbol}-${idx}`}
                              type="button"
                              onClick={() => openChart(item.tvSymbol)}
                              title={`${item.symbol} (${item.name})`}
                              className={`flex flex-col items-center justify-center border px-1 text-center leading-tight text-white transition hover:brightness-110 ${
                                isHero ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
                              } ${getTileColor(pct)}`}
                            >
                              {showLogoBadge && (
                                <span className="mb-0.5 rounded bg-black/30 px-1 py-0.2 text-[9px] font-bold tracking-tight text-white/90">
                                  {item.country}
                                </span>
                              )}
                              <span
                                className={`max-w-full truncate font-extrabold ${
                                  isHero ? "text-sm" : "text-[11px]"
                                }`}
                              >
                                {item.symbol}
                              </span>
                              <span
                                className={`font-mono font-bold tabular-nums ${
                                  isHero ? "text-xs" : "text-[10px]"
                                }`}
                              >
                                {pct >= 0 ? "+" : ""}
                                {pct.toFixed(2)}%
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid auto-rows-[54px] grid-cols-3 gap-0 sm:grid-cols-6 lg:grid-cols-10">
                {filteredStocks.map((item, idx) => {
                  const pct = getPct(item);
                  const isHero = idx < 4 && item.weight >= 19;
                  return (
                    <button
                      key={`${item.tvSymbol}-${idx}`}
                      type="button"
                      onClick={() => openChart(item.tvSymbol)}
                      title={`${item.symbol} (${item.name})`}
                      className={`flex flex-col items-center justify-center border px-1 text-center leading-tight text-white ${
                        isHero ? "col-span-2 row-span-2" : "col-span-1 row-span-1"
                      } ${getTileColor(pct)}`}
                    >
                      <span
                        className={`max-w-full truncate font-extrabold ${
                          isHero ? "text-sm" : "text-[11px]"
                        }`}
                      >
                        {item.symbol}
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          isHero ? "text-xs" : "text-[10px]"
                        }`}
                      >
                        {pct >= 0 ? "+" : ""}
                        {pct.toFixed(2)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Economic Calendar: Shows Country Selection First -> Data on Country Press */}
      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 text-xs font-bold text-white">
            {tText("Select a country to view economic calendar")}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {COUNTRY_LIST.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCalendarCountry(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  calendarCountry === c
                    ? "bg-sky-600 text-white"
                    : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {!calendarCountry ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#060e21] p-6 text-center text-slate-400">
              Choose a country above to see its upcoming economic calendar data.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Date</th>
                    <th className="py-2">Time</th>
                    <th className="py-2">Event</th>
                    <th className="py-2">Impact</th>
                    <th className="py-2 text-right">Forecast</th>
                    <th className="py-2 text-right">Previous</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {COUNTRY_CALENDAR_DATA[calendarCountry].map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono text-slate-300">{row.date}</td>
                      <td className="py-2.5 font-mono text-slate-400">{row.time}</td>
                      <td className="py-2.5 font-semibold text-white">{row.event}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            row.impact === "High"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {row.impact}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono text-sky-300">{row.forecast}</td>
                      <td className="py-2.5 text-right font-mono text-slate-400">{row.previous}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* News Tab: Shows Country Selection First -> News on Country Press */}
      {activeTab === "news" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 text-xs font-bold text-white">
            {tText("Select a country to view market news")}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {COUNTRY_LIST.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewsCountry(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  newsCountry === c
                    ? "bg-sky-600 text-white"
                    : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {!newsCountry ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#060e21] p-6 text-center text-slate-400">
              Choose a country above to load its market news.
            </div>
          ) : (
            <div className="space-y-2.5">
              {COUNTRY_NEWS_DATA[newsCountry].map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-slate-800 bg-[#060e21] p-3.5"
                >
                  <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="font-semibold text-sky-400">{newsCountry}</span>
                    <span>•</span>
                    <span>{n.source}</span>
                    <span>•</span>
                    <span>{n.time}</span>
                  </div>
                  <div className="mb-1 text-sm font-bold text-white">{n.title}</div>
                  <p className="text-slate-400">{n.summary}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Tools Tab: Shows Tools Only */}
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
              <span className="font-bold text-emerald-400">
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
              </span>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="flex flex-wrap items-center gap-3">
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
              <span className="font-bold text-emerald-400">${pipValueUsd.toFixed(2)} / pip</span>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="flex flex-wrap items-center gap-3">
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
              <span className="font-bold text-sky-400">
                Margin: ${requiredMargin.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="flex flex-wrap items-center gap-2">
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
              <span className="font-bold text-emerald-400">
                P&amp;L: {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)}
              </span>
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
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
                <div>S3: {s3.toFixed(2)}</div>
                <div>S2: {s2.toFixed(2)}</div>
                <div>S1: {s1.toFixed(2)}</div>
                <div className="text-sky-400">PP: {pp.toFixed(2)}</div>
                <div className="text-emerald-400">R1: {r1.toFixed(2)}</div>
                <div className="text-emerald-400">R2: {r2.toFixed(2)}</div>
                <div className="text-emerald-400">R3: {r3.toFixed(2)}</div>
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
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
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
            <div className="flex flex-wrap items-center gap-2">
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
              <span className="font-bold text-emerald-400">
                FV: ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
          )}

          {activeTool === "position" && (
            <div className="flex flex-wrap items-center gap-2">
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
              <span className="font-bold text-emerald-400">
                Risk: ${riskDollars.toFixed(2)} · Shares: {positionShares}
              </span>
            </div>
          )}
        </Card>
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
                  onClick={() => openChart(sym)}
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

      {(activeTab === "technical" || activeTab === "screener" || activeTab === "analysis") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {activeIndexMeta.label} ({filteredStocks.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Company</th>
                  <th className="py-2">Sector</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change</th>
                  <th className="py-2 text-right">RSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {filteredStocks.map((s, i) => {
                  const pct = getPct(s);
                  return (
                    <tr
                      key={`${s.tvSymbol}-${i}`}
                      onClick={() => openChart(s.tvSymbol)}
                      className="cursor-pointer hover:bg-slate-800/50"
                    >
                      <td className="py-2 font-bold text-sky-400">{s.symbol}</td>
                      <td className="py-2">{s.name}</td>
                      <td className="py-2 text-slate-400">{s.sector}</td>
                      <td className="py-2 text-right font-mono">{s.price.toLocaleString()}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          pct >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {pct >= 0 ? "+" : ""}
                        {pct.toFixed(2)}%
                      </td>
                      <td className="py-2 text-right font-mono">{s.rsi}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
