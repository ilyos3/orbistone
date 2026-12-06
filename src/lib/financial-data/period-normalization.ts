export interface NormalizedPeriod {
  label: string;
  sortKey: number;
  granularity: "monthly" | "quarterly" | "annual" | "custom";
  isPeriodHeader: boolean;
}

export function parsePeriodToken(raw: string): NormalizedPeriod {
  const s = String(raw ?? "").trim();
  if (!s) {
    return { label: "UNSPECIFIED", sortKey: 99999999, granularity: "custom", isPeriodHeader: false };
  }

  const ymMatch = s.match(/^(\d{4})[-/](\d{1,2})$/);
  if (ymMatch) {
    const y = Number(ymMatch[1]);
    const m = Number(ymMatch[2]);
    if (m >= 1 && m <= 12) {
      return {
        label: `${y}-${String(m).padStart(2, "0")}`,
        sortKey: y * 10000 + m * 100 + 1,
        granularity: "monthly",
        isPeriodHeader: true,
      };
    }
  }

  const ymdMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymdMatch) {
    const y = Number(ymdMatch[1]);
    const m = Number(ymdMatch[2]);
    const d = Number(ymdMatch[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return {
        label: `${y}-${String(m).padStart(2, "0")}`,
        sortKey: y * 10000 + m * 100 + d,
        granularity: "monthly",
        isPeriodHeader: true,
      };
    }
  }

  const qMatch = s.match(/^(?:FY)?(\d{4})[-_\s]?Q([1-4])$/i);
  if (qMatch) {
    const y = Number(qMatch[1]);
    const q = Number(qMatch[2]);
    return {
      label: `${y}-Q${q}`,
      sortKey: y * 10000 + q * 300,
      granularity: "quarterly",
      isPeriodHeader: true,
    };
  }

  const fyMatch = s.match(/^(?:FY)?(\d{4})$/i);
  if (fyMatch) {
    const y = Number(fyMatch[1]);
    return {
      label: `FY${y}`,
      sortKey: y * 10000 + 1231,
      granularity: "annual",
      isPeriodHeader: true,
    };
  }

  return { label: s, sortKey: 50000000, granularity: "custom", isPeriodHeader: false };
}
