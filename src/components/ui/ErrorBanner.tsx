import React from "react";
import { AlertTriangle } from "lucide-react";

interface ErrorBannerProps {
  title?: string;
  message: string;
}

export function ErrorBanner({
  title = "Unable to load data",
  message,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-900"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
      <div className="text-xs">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-rose-800">{message}</p>
      </div>
    </div>
  );
}
