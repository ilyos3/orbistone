"use client";

import React, { useEffect, useMemo, useState } from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";
import Link from "next/link";
import {
  TrendingUp,
  Building2,
  Globe,
  Briefcase,
  FileText,
  BarChart3,
  Wrench,
  Calculator,
  PieChart,
  Scale,
  ArrowRight,
  Coins,
  Euro,
  ArrowUpRight,
} from "lucide-react";
import { feature } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import { useUserProfile } from "@/context/UserProfileContext";

const KPIS = [
  {
    id: "sp500",
    label: "S&P 500",
    value: "5,842.10",
    change: "+0.82%",
    up: true,
    stroke: "#34d399",
    fill: "rgba(52, 211, 153, 0.16)",
    line: "M 0 28 L 14 23 L 28 25 L 44 17 L 58 20 L 74 12 L 88 15 L 104 9",
    area: "M 0 28 L 14 23 L 28 25 L 44 17 L 58 20 L 74 12 L 88 15 L 104 9 L 104 34 L 0 34 Z",
    icon: "sp",
  },
  {
    id: "nasdaq",
    label: "NASDAQ",
    value: "18,420.50",
    change: "+1.14%",
    up: true,
    stroke: "#38bdf8",
    fill: "rgba(56, 189, 248, 0.18)",
    line: "M 0 30 L 16 25 L 32 27 L 48 18 L 64 21 L 80 12 L 92 15 L 104 7",
    area: "M 0 30 L 16 25 L 32 27 L 48 18 L 64 21 L 80 12 L 92 15 L 104 7 L 104 34 L 0 34 Z",
    icon: "nq",
  },
  {
    id: "gold",
    label: "GOLD",
    value: "$2,650.20",
    change: "+0.34%",
    up: true,
    stroke: "#f59e0b",
    fill: "rgba(245, 158, 11, 0.16)",
    line: "M 0 27 L 16 28 L 32 21 L 46 23 L 62 15 L 78 18 L 90 11 L 104 13",
    area: "M 0 27 L 16 28 L 32 21 L 46 23 L 62 15 L 78 18 L 90 11 L 104 13 L 104 34 L 0 34 Z",
    icon: "au",
  },
  {
    id: "eurusd",
    label: "EUR / USD",
    value: "1.0842",
    change: "-0.12%",
    up: false,
    stroke: "#f87171",
    fill: "rgba(248, 113, 113, 0.16)",
    line: "M 0 11 L 16 15 L 32 13 L 48 21 L 64 18 L 80 26 L 92 24 L 104 29",
    area: "M 0 11 L 16 15 L 32 13 L 48 21 L 64 18 L 80 26 L 92 24 L 104 29 L 104 34 L 0 34 Z",
    icon: "fx",
  },
];

const REGION_BY_TF: Record<string, { name: string; change: string; up: boolean }[]> = {
  "1D": [
    { name: "U.S. Markets", change: "+0.44%", up: true },
    { name: "European Markets", change: "+0.21%", up: true },
    { name: "Asian Markets", change: "-0.15%", up: false },
    { name: "Commodities", change: "+0.18%", up: true },
    { name: "Cryptocurrency", change: "+1.12%", up: true },
  ],
  "1W": [
    { name: "U.S. Markets", change: "+0.78%", up: true },
    { name: "European Markets", change: "+0.42%", up: true },
    { name: "Asian Markets", change: "+0.31%", up: true },
    { name: "Commodities", change: "+0.19%", up: true },
    { name: "Cryptocurrency", change: "+2.45%", up: true },
  ],
  "1M": [
    { name: "U.S. Markets", change: "+1.02%", up: true },
    { name: "European Markets", change: "+0.68%", up: true },
    { name: "Asian Markets", change: "+0.45%", up: true },
    { name: "Commodities", change: "+0.23%", up: true },
    { name: "Cryptocurrency", change: "+1.87%", up: true },
  ],
  "3M": [
    { name: "U.S. Markets", change: "+4.65%", up: true },
    { name: "European Markets", change: "+2.90%", up: true },
    { name: "Asian Markets", change: "+3.18%", up: true },
    { name: "Commodities", change: "+1.54%", up: true },
    { name: "Cryptocurrency", change: "+9.40%", up: true },
  ],
  "1Y": [
    { name: "U.S. Markets", change: "+18.42%", up: true },
    { name: "European Markets", change: "+11.25%", up: true },
    { name: "Asian Markets", change: "+13.80%", up: true },
    { name: "Commodities", change: "+8.95%", up: true },
    { name: "Cryptocurrency", change: "+42.10%", up: true },
  ],
};

const PRIMARY_HUBS = [
  { city: "San Francisco", index: "NASDAQ +1.14%", lon: -122.4, lat: 37.7, color: "#38bdf8" },
  { city: "Chicago", index: "CME +0.71%", lon: -87.6, lat: 41.8, color: "#34d399" },
  { city: "New York", index: "S&P 500 +1.02%", lon: -74.0, lat: 40.7, color: "#34d399" },
  { city: "Toronto", index: "TSX +0.63%", lon: -79.4, lat: 43.6, color: "#38bdf8" },
  { city: "São Paulo", index: "IBOV +0.54%", lon: -46.6, lat: -23.5, color: "#38bdf8" },
  { city: "London", index: "FTSE +0.68%", lon: -0.1, lat: 51.5, color: "#34d399" },
  { city: "Frankfurt", index: "DAX +0.74%", lon: 8.6, lat: 50.1, color: "#38bdf8" },
  { city: "Zurich", index: "SMI +0.49%", lon: 8.5, lat: 47.3, color: "#34d399" },
  { city: "Dubai", index: "DFM +0.39%", lon: 55.3, lat: 25.2, color: "#38bdf8" },
  { city: "Mumbai", index: "NIFTY +0.61%", lon: 72.8, lat: 19.0, color: "#34d399" },
  { city: "Singapore", index: "STI +0.33%", lon: 103.8, lat: 1.3, color: "#38bdf8" },
  { city: "Hong Kong", index: "HSI +0.52%", lon: 114.1, lat: 22.3, color: "#34d399" },
  { city: "Shanghai", index: "SSE +0.48%", lon: 121.4, lat: 31.2, color: "#38bdf8" },
  { city: "Seoul", index: "KOSPI +0.76%", lon: 126.9, lat: 37.5, color: "#34d399" },
  { city: "Tokyo", index: "NIKKEI +0.89%", lon: 139.7, lat: 35.6, color: "#34d399" },
  { city: "Sydney", index: "ASX +0.41%", lon: 151.2, lat: -33.8, color: "#38bdf8" },
];

const CLUSTER_SPARKS: [number, number][] = [
  [-118.2, 34.0], [-95.3, 29.7], [-84.3, 33.7], [-71.0, 42.3], [-99.1, 19.4],
  [-58.3, -34.6], [-70.6, -33.4], [2.3, 48.8], [4.9, 52.3], [12.5, 41.9],
  [-3.7, 40.4], [18.0, 59.3], [28.9, 41.0], [37.6, 55.7], [31.2, 30.0],
  [28.0, -26.2], [77.2, 28.6], [100.5, 13.7], [106.8, -6.2], [116.4, 39.9],
  [121.5, 25.0], [135.5, 34.6], [144.9, -37.8], [174.7, -36.8],
];

function projectLonLat(lon: number, lat: number): [number, number] {
  const x = ((lon + 180) / 360) * 560;
  const clampedLat = Math.max(-60, Math.min(84, lat));
  const y = ((84 - clampedLat) / 144) * 255;
  return [x, y];
}

function geometryToPath(geometry: { type: string; coordinates: unknown }): string {
  const ringToSvg = (ring: number[][]) =>
    ring
      .map(([lon, lat], idx) => {
        const [x, y] = projectLonLat(lon, lat);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ") + " Z";

  if (geometry.type === "Polygon") {
    return (geometry.coordinates as number[][][]).map(ringToSvg).join(" ");
  }
  if (geometry.type === "MultiPolygon") {
    return (geometry.coordinates as number[][][][])
      .flatMap((poly) => poly.map(ringToSvg))
      .join(" ");
  }
  return "";
}

const ALLOCATION = [
  { label: "Equities", pct: "55.0%", color: "#06b6d4", dash: "117.8 213.6", offset: "0" },
  { label: "ETFs", pct: "25.0%", color: "#2563eb", dash: "53.4 213.6", offset: "-117.8" },
  { label: "Cash", pct: "15.0%", color: "#64748b", dash: "32.0 213.6", offset: "-171.2" },
  { label: "Others", pct: "5.0%", color: "#8b5cf6", dash: "10.4 213.6", offset: "-203.2" },
];

const RESEARCH_ITEMS = [
  {
    title: "Apple: Strong Long-Term Growth Potential",
    meta: "2 hours ago • Equity Research",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=320&q=80",
    fallback: "from-sky-600/40 via-blue-800/40 to-slate-900",
  },
  {
    title: "Microsoft: AI Drives Next Growth Cycle",
    meta: "4 hours ago • Company Analysis",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=320&q=80",
    fallback: "from-indigo-600/40 via-cyan-800/40 to-slate-900",
  },
  {
    title: "Gold: A Hedge in Uncertain Times",
    meta: "1 day ago • Market Insights",
    image:
      "https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=320&q=80",
    fallback: "from-amber-600/40 via-yellow-800/40 to-slate-900",
  },
];

const MOVERS = {
  Gainers: [
    { name: "NVIDIA", change: "+4.32%", kind: "nvda" },
    { name: "Meta Platforms", change: "+3.87%", kind: "meta" },
    { name: "Tesla", change: "+3.21%", kind: "tsla" },
  ],
  Losers: [
    { name: "Intel Corp", change: "-2.45%", kind: "intc" },
    { name: "Boeing Co", change: "-1.92%", kind: "ba" },
    { name: "Pfizer Inc", change: "-1.41%", kind: "pfe" },
  ],
  "Most Active": [
    { name: "Apple Inc", change: "+1.28%", kind: "aapl" },
    { name: "NVIDIA", change: "+4.32%", kind: "nvda" },
    { name: "Amazon.com", change: "+1.64%", kind: "amzn" },
  ],
};

function renderKpiIcon(type: string) {
  if (type === "nq") {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400"><BarChart3 className="h-4 w-4" /></span>
    );
  }
  if (type === "au") {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
        <Coins className="h-4 w-4" />
      </span>
    );
  }
  if (type === "fx") {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
        <Euro className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
      <TrendingUp className="h-4 w-4" />
    </span>
  );
}

function renderMoverIcon(kind: string) {
  if (kind === "nvda") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M9.5 7.5c2.8-2.2 7.5-1.8 9.8 1.2-2.2-.8-5.3-.5-7.4 1.3-1.5 1.2-2.2 3-2 4.8-1.9-1.8-2.3-5.4-.4-7.3z" />
        </svg>
      </span>
    );
  }
  if (kind === "meta") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-400">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M5 14c0-3 2-5 4-5 1.8 0 3 2 4 4s2.2 4 4 4c2 0 4-2 4-5" />
        </svg>
      </span>
    );
  }
  if (kind === "tsla") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-black text-rose-400">
        T
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-200">
      {kind.toUpperCase().slice(0, 3)}
    </span>
  );
}

interface MoverItem {
  symbol?: string;
  name: string;
  kind: string;
  market?: "US" | "JP";
  pct?: number;
  change: string;
  volume?: number;
  volumeLabel?: string;
}

export function DashboardOverview() {
  const { profile, isLoading, setSignInModalOpen } = useUserProfile();
  const [timeframe, setTimeframe] = useState("1M");
  const [activeHub, setActiveHub] = useState<(typeof PRIMARY_HUBS)[number] | null>(null);
  const [moverTab, setMoverTab] = useState<"Gainers" | "Losers" | "Most Active">("Gainers");
  const [mounted, setMounted] = useState(false);
  const [kpis, setKpis] = useState(KPIS);
  const [movers, setMovers] = useState<Record<"Gainers" | "Losers" | "Most Active", MoverItem[]>>(MOVERS);
  const [isLiveFeed, setIsLiveFeed] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    setMounted(true);
    let active = true;

    const refreshLiveMarkets = async () => {
      try {
        const res = await fetch("/api/markets", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        setKpis((prev) =>
          prev.map((item) => {
            const live = data.liveKpis.find((k: { id: string }) => k.id === item.id);
            if (!live) return item;
            return {
              ...item,
              value: live.value,
              change: live.change,
              up: live.up,
              stroke: live.up ? (item.id === "gold" ? "#f59e0b" : "#34d399") : "#f87171",
              fill: live.up
                ? item.id === "gold"
                  ? "rgba(245, 158, 11, 0.16)"
                  : "rgba(52, 211, 153, 0.16)"
                : "rgba(248, 113, 113, 0.16)",
              line: live.line,
              area: live.area,
            };
          })
        );
        setIsLiveFeed(true);
        setLastUpdated(
          new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
        );
      } catch {}
    };

    refreshLiveMarkets();
    const timer = window.setInterval(refreshLiveMarkets, 45000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const countryPaths = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = worldData as any;
    const geo = feature(topo, topo.objects.countries) as unknown as {
      features: Array<{ id?: string; geometry: { type: string; coordinates: unknown } }>;
    };
    return geo.features
      .filter((f) => String(f.id) !== "010")
      .map((f, i) => ({ id: f.id ?? i, d: geometryToPath(f.geometry) }));
  }, []);

  const regions = REGION_BY_TF[timeframe] ?? REGION_BY_TF["1M"];

  return (
    <div className="space-y-5">
<section className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-[#060f24] via-[#0a1938] to-[#07132b] px-6 py-8 shadow-xl sm:px-8">
        <img
          src="https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1600&q=85"
          alt="Lower Manhattan Financial District"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 object-cover object-center opacity-50 mix-blend-luminosity"
          style={{
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,1) 100%)",
            maskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,1) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060f24] via-[#060f24]/85 to-sky-950/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 82% 28%, rgba(56, 189, 248, 0.28), transparent 46%), radial-gradient(circle at 64% 82%, rgba(16, 185, 129, 0.18), transparent 44%), linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 100% 100%, 36px 36px, 36px 36px",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 900 260"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
          preserveAspectRatio="xMaxYMid slice"
        >
          <g fill="none">
            <ellipse cx="755" cy="130" rx="185" ry="62" transform="rotate(-22 755 130)" stroke="#38bdf8" strokeOpacity="0.24" strokeWidth="1.4" />
            <circle cx="755" cy="130" r="145" stroke="#38bdf8" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="5 5" />
            <path d="M 470 215 L 545 182 L 615 194 L 690 132 L 765 144 L 845 74 L 905 86" stroke="#34d399" strokeOpacity="0.38" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="845" cy="74" r="4.5" fill="#34d399" fillOpacity="0.8" />
          </g>
        </svg>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-sky-400/30 bg-[#050b18]/90 shadow-lg ring-1 ring-white/10">
              <svg viewBox="0 0 120 120" className="h-11 w-11" fill="none" aria-label="Orbistone Logo">
                <ellipse cx="60" cy="61" rx="41" ry="14" transform="rotate(-24 60 61)" stroke="#2563eb" strokeWidth="4.5" />
                <polygon points="60,28 38,41 60,54" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.4" />
                <polygon points="60,28 82,41 60,54" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
                <polygon points="38,41 38,67 60,54" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.4" />
                <polygon points="38,67 60,80 60,54" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
                <polygon points="82,41 60,54 82,67" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
                <polygon points="82,67 60,80 60,54" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
                <path d="M 24 73 C 35 84, 63 83, 89 67" stroke="#3b82f6" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="99" cy="64" r="4.8" fill="#2563eb" />
              </svg>
            </div>
            <div>
              <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                <span>Orbistone</span>
                <span className="text-slate-500">•</span>
                <span>Financial Intelligence</span>
              </div>
              {isLoading ? (
                <div className="h-9 w-72 animate-pulse rounded-xl bg-slate-800/80" />
              ) : profile.isAuthenticated ? (
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[34px]">
                  Welcome back, {profile.firstName}!
                </h1>
              ) : (
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[34px]">
                  Welcome to Orbistone
                </h1>
              )}
              <p className="mt-1 text-sm text-slate-300 sm:text-[15px]">
                Explore markets. Analyze value. Build wealth.
              </p>
            </div>
          </div>
          {!isLoading && !profile.isAuthenticated ? (
            <button
              type="button"
              onClick={() => setSignInModalOpen(true)}
              className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-200 backdrop-blur-xs transition hover:bg-sky-500/25"
            >
              Sign in to personalize workspace →
            </button>
          ) : null}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.id}
            className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-4 shadow-md"
          >
            <div className="flex items-end justify-between gap-2">
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 shrink-0">{renderKpiIcon(kpi.icon)}</div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                    {kpi.label}
                  </p>
                  <p className="tabular-nums mt-0.5 truncate text-lg font-bold text-white">
                    {kpi.value}
                  </p>
                  <p
                    className={`tabular-nums mt-0.5 text-xs font-semibold ${
                      kpi.up ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {kpi.up ? "▲" : "▼"} {kpi.change}
                  </p>
                </div>
              </div>
              <svg viewBox="0 0 104 34" className="h-9 w-24 shrink-0">
                <path d={kpi.area} fill={kpi.fill} />
                <path
                  d={kpi.line}
                  fill="none"
                  stroke={kpi.stroke}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-sky-400" />
              <h2 className="text-[15px] font-semibold text-white">Global Market Overview {isLiveFeed ? (
                  <span className="ml-2 inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Live · {lastUpdated}
                  </span>
                ) : (
                  <span className="ml-2 rounded border border-slate-700/80 bg-slate-800/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                    Sample data
                  </span>
                )}</h2>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 text-[11px]">
              {["1D", "1W", "1M", "3M", "1Y"].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-md px-2.5 py-0.5 font-semibold transition ${
                    timeframe === tf ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-[radial-gradient(ellipse_at_50%_45%,#0f2752_0%,#050b19_100%)] p-1.5 md:col-span-7">
              <svg viewBox="0 0 560 255" className="h-48 w-full">
                <defs>
                  <radialGradient id="cyanHubGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="emeraldHubGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#34d399" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <g fill="#173563" stroke="#2c5fa3" strokeWidth="0.55" strokeLinejoin="round">
                  {countryPaths.map((c) => (
                    <path key={c.id} d={c.d} />
                  ))}
                </g>

                {CLUSTER_SPARKS.map(([lon, lat], idx) => {
                  const [cx, cy] = projectLonLat(lon, lat);
                  return (
                    <g key={idx}>
                      <circle cx={cx} cy={cy} r="5.5" fill="url(#cyanHubGlow)" />
                      <circle cx={cx} cy={cy} r="1.4" fill="#bae6fd" />
                    </g>
                  );
                })}

                {PRIMARY_HUBS.map((hub) => {
                  const [cx, cy] = projectLonLat(hub.lon, hub.lat);
                  const selected = activeHub?.city === hub.city;
                  const isEmerald = hub.color === "#34d399";
                  return (
                    <g
                      key={hub.city}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveHub(hub)}
                      onClick={() => setActiveHub(hub)}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={selected ? 13 : 8.5}
                        fill={isEmerald ? "url(#emeraldHubGlow)" : "url(#cyanHubGlow)"}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={selected ? 3.4 : 2.2}
                        fill="#ffffff"
                        stroke={hub.color}
                        strokeWidth="1.3"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="flex items-center justify-between border-t border-slate-800/70 bg-[#050c1d]/90 px-3 py-1 text-[10.5px] text-slate-400">
                <span>
                  {activeHub ? (
                    <strong className="font-semibold text-sky-300">
                      {activeHub.city}: {activeHub.index}
                    </strong>
                  ) : (
                    "Hover any glowing market hub"
                  )}
                </span>
                <span className="text-slate-500">Global Exchanges</span>
              </div>
            </div>

            <div className="space-y-2.5 md:col-span-5">
              {regions.map((region) => (
                <div
                  key={region.name}
                  className="flex items-center justify-between border-b border-slate-800/60 pb-1.5 text-xs last:border-none"
                >
                  <span className="text-slate-300">{region.name}</span>
                  <span
                    className={`tabular-nums font-semibold ${
                      region.up ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {region.change}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Briefcase className="h-4 w-4 text-sky-400" />
              <h2 className="text-[15px] font-semibold text-white">Portfolio Overview</h2>
            </div>
            <span className="text-[11px] text-slate-400">Total Value</span>
          </div>

          <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="flex items-center gap-3 sm:col-span-7">
              <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0 -rotate-90">
                {ALLOCATION.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="50"
                    cy="50"
                    r="34"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="13"
                    strokeDasharray={seg.dash}
                    strokeDashoffset={seg.offset}
                  />
                ))}
              </svg>
              <div className="space-y-1.5 text-[11px]">
                {ALLOCATION.map((seg) => (
                  <div key={seg.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-200">{seg.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-end justify-between sm:col-span-5">
              <div className="text-right">
                <p className="tabular-nums text-xl font-bold text-white">$24,850.32</p>
                <p className="tabular-nums text-xs font-semibold text-emerald-400">▲ +2.47%</p>
              </div>
              <svg viewBox="0 0 112 36" className="my-2 h-9 w-28">
                <path
                  d="M 0 30 L 20 24 L 40 27 L 64 16 L 86 19 L 112 7 L 112 36 L 0 36 Z"
                  fill="rgba(45, 212, 191, 0.14)"
                />
                <polyline
                  fill="none"
                  stroke="#2dd4bf"
                  strokeWidth="2.2"
                  points="0,30 20,24 40,27 64,16 86,19 112,7"
                />
              </svg>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500/60 hover:text-white"
              >
                View Portfolio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-sky-400" />
              <h2 className="text-[15px] font-semibold text-white">Recent Research</h2>
            </div>
            <Link href="/research" className="text-xs font-medium text-sky-400 hover:text-sky-300">
              View All →
            </Link>
          </div>
          <div className="mt-3.5 space-y-3">
            {RESEARCH_ITEMS.map((item) => (
              <Link
                key={item.title}
                href="/research"
                className="group flex items-center gap-3 rounded-xl border border-slate-800/60 bg-[#070f21] p-2 transition hover:border-slate-700"
              >
                <div
                  className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br ${item.fallback}`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white group-hover:text-sky-300">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{item.meta}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-5 xl:col-span-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-sky-400" />
            <h2 className="text-[15px] font-semibold text-white">Top Movers</h2>
          </div>
          <div className="mt-3 flex gap-4 border-b border-slate-800 text-xs">
            {(["Gainers", "Losers", "Most Active"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMoverTab(tab)}
                className={`pb-2 font-medium transition ${
                  moverTab === tab
                    ? "border-b-2 border-sky-400 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-2.5">
            {movers[moverTab].map((m) => (
              <div key={m.name} className="flex items-center justify-between text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  {renderMoverIcon(m.kind)}
                  <span className="truncate font-medium text-slate-200">
                    {m.name}
                    {moverTab === "Most Active" && Boolean(m.volumeLabel) ? (
                      <span className="ml-1.5 text-[10px] text-slate-400">Vol {m.volumeLabel}</span>
                    ) : null}
                  </span>
                </div>
                <span
                  className={`tabular-nums inline-flex items-center gap-0.5 font-semibold ${
                    m.change.startsWith("-") ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {m.change}
                  {!m.change.startsWith("-") ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-5 xl:col-span-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-sky-400" />
            <h2 className="text-[15px] font-semibold text-white">Quick Tools</h2>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-3">
            {[
              {
                label: "DCF Valuation",
                href: "/analysis",
                icon: <Calculator className="h-4 w-4 text-sky-300" />,
              },
              {
                label: "Financial Ratios",
                href: "/analysis",
                icon: <BarChart3 className="h-4 w-4 text-sky-300" />,
              },
              {
                label: "Budget Planner",
                href: "/dashboard/budget-planner",
                icon: <PieChart className="h-4 w-4 text-sky-300" />,
              },
              {
                label: "Compare Companies",
                href: "/research",
                icon: <Scale className="h-4 w-4 text-sky-300" />,
              },
            ].map((tool) => (
              <Link
                key={tool.label}
                href={tool.href}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-700/70 bg-[#0d1b38] px-3 py-4 text-center shadow-inner transition hover:border-sky-500/60 hover:bg-[#12254c]"
              >
                {tool.icon}
                <span className="text-xs font-medium text-slate-100">{tool.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
