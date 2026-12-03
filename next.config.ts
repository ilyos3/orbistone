import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdfjs-dist"],
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/corporate-finance/budgeting",
        destination: "/corporate-finance/budget-builder",
        permanent: false,
      },
      {
        source: "/corporate-finance/scenario-simulator",
        destination: "/corporate-finance/scenario-planning",
        permanent: false,
      },
      {
        source: "/corporate-finance/cash-flow-simulator",
        destination: "/corporate-finance/cash-flow-planning",
        permanent: false,
      },
      {
        source: "/corporate-finance/financial-performance-tracker",
        destination: "/corporate-finance",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
