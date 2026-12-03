"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileSpreadsheet, FileText, Search, Trash2, Upload } from "lucide-react";
import {
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  ProvenanceBadge,
} from "@/components/ui/state-primitives";
import type { FileRecord } from "@/app/api/files/route";
import type { ImportedBatchSummary } from "@/app/api/imports/route";

export function FileManagerWorkspace() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [imports, setImports] = useState<ImportedBatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fRes = await fetch("/api/files", { cache: "no-store" });
      if (!fRes.ok) {
        const errData = await fRes.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to load uploaded files.");
      }
      const fJson = await fRes.json();
      const iRes = await fetch("/api/imports", { cache: "no-store" });
      const iJson = await iRes.json();
      if (!iRes.ok) {
        throw new Error(iJson.error || "Failed to load import history.");
      }
      const list: FileRecord[] = Array.isArray(fJson.files) ? fJson.files : [];
      setFiles(list);
      setImports(Array.isArray(iJson.imports) ? iJson.imports : []);
      if (list.length > 0 && !selectedFileId) {
        setSelectedFileId(list[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load File Management workspace.");
    } finally {
      setLoading(false);
    }
  }, [selectedFileId]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const selectedFile = useMemo(
    () => files.find((f) => f.id === selectedFileId) || null,
    [files, selectedFileId]
  );

  const selectFileForReview = (file: FileRecord) => {
    setSelectedFileId(file.id);
    setActionNotice(null);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setActionNotice(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/files", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.file) {
        throw new Error(data.error || "Upload failed.");
      }
      const created: FileRecord = data.file;
      setFiles((prev) => [created, ...prev]);
      selectFileForReview(created);
      setActionNotice(
        created.processingStatus === "Failed"
          ? `Uploaded ${created.originalFilename}, but processing flagged an issue: ${created.errorMessage}`
          : `Uploaded and parsed ${created.originalFilename} (${created.processingStatus}).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (fileId: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/files/${encodeURIComponent(fileId)}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to delete file.");
      }
      const nextFiles = files.filter((f) => f.id !== fileId);
      setFiles(nextFiles);
      if (selectedFileId === fileId) {
        setSelectedFileId(nextFiles[0]?.id || null);
      }
      setActionNotice("Deleted file from workspace.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete file.");
    }
  };

  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      const matchesType = typeFilter === "all" || f.fileType.toLowerCase() === typeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        f.originalFilename.toLowerCase().includes(q) ||
        f.detectedDataType.toLowerCase().includes(q) ||
        f.detectedPeriod.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [files, searchQuery, typeFilter]);

  const primarySheet = selectedFile?.sheets[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--foreground)]">My Workspace · File Management &amp; Import</h1>
            <ProvenanceBadge origin="LIVE_API" timestamp="File Parser" />
          </div>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Upload and inspect CSV, XLSX, XLS, or PDF files. Save supported corporate statements from the Corporate Finance page; other import destinations are not yet available.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading & Parsing..." : "Upload Financial File"}</span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls,.pdf,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {actionNotice ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-[var(--foreground)]">
          {actionNotice}
        </div>
      ) : null}

      {error ? <ErrorPanel message={error} onRetry={loadWorkspaceData} /> : null}

      {loading ? (
        <LoadingPanel label="Loading workspace files and import history..." />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--foreground)]">Uploaded Files ({filteredFiles.length})</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search filename or period..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--input)] py-1.5 pr-3 pl-8 text-xs text-[var(--foreground)]"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by file type"
                className="rounded-lg border border-[var(--border)] bg-[var(--input)] px-2.5 py-1.5 text-xs text-[var(--foreground)]"
              >
                <option value="all">All Types</option>
                <option value="csv">CSV</option>
                <option value="xlsx">XLSX</option>
                <option value="xls">XLS</option>
                <option value="pdf">PDF</option>
              </select>
            </div>

            {filteredFiles.length === 0 ? (
              <EmptyPanel
                title="No uploaded files yet"
                description="Upload a CSV, XLSX, XLS, or PDF financial statement, budget, or transaction file to begin."
              />
            ) : (
              <div className="space-y-2.5">
                {filteredFiles.map((f) => {
                  const isSelected = f.id === selectedFile?.id;
                  return (
                    <div
                      key={f.id}
                      className={`rounded-xl border p-3.5 transition ${
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--secondary-surface)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--secondary-surface)]/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => selectFileForReview(f)}
                          className="text-left"
                        >
                          <div className="flex items-center gap-2">
                            {f.fileType === "pdf" ? (
                              <FileText className="h-4 w-4 text-[var(--primary)]" />
                            ) : (
                              <FileSpreadsheet className="h-4 w-4 text-[var(--positive)]" />
                            )}
                            <span className="text-xs font-semibold text-[var(--foreground)]">
                              {f.originalFilename}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                            {f.fileType.toUpperCase()} · {(f.fileSizeBytes / 1024).toFixed(1)} KB · {f.detectedPeriod} · {f.detectedCurrency}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-[var(--foreground)]">
                            Status: {f.processingStatus} · Storage:{" "}
                            {f.sourceMode === "supabase" ? "Private Storage" : "Temporary Session Memory"}
                          </p>
                          {f.errorMessage ? (
                            <p className="mt-1 text-[11px] text-[var(--negative)]">{f.errorMessage}</p>
                          ) : null}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/api/files/${encodeURIComponent(f.id)}/download`}
                            title="Download original file"
                            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--foreground)] hover:bg-[var(--muted)]"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(f.id)}
                            title="Delete file"
                            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--negative)] hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-7">
            {!selectedFile ? (
              <EmptyPanel
                title="Select a file to inspect"
                description="Choose an uploaded file to review its extracted rows and validation warnings."
              />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      File Preview · {selectedFile.originalFilename}
                    </h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Detected Type: {selectedFile.detectedDataType} · Status: {selectedFile.processingStatus}
                    </p>
                  </div>
                  <a
                    href={`/api/files/${encodeURIComponent(selectedFile.id)}/download`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--secondary-surface)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Original</span>
                  </a>
                </div>

                {selectedFile.warnings.length > 0 ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-[var(--foreground)]">
                    <p className="font-semibold">Validation Warnings</p>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5">
                      {selectedFile.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {primarySheet && primarySheet.headers.length > 0 ? (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--table-header)] text-[11px] font-semibold text-[var(--muted-foreground)]">
                          <tr>
                            {primarySheet.headers.slice(0, 6).map((h) => (
                              <th key={h} className="px-3 py-2">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                          {primarySheet.rows.slice(0, 8).map((row, idx) => (
                            <tr key={idx}>
                              {primarySheet.headers.slice(0, 6).map((h) => (
                                <td key={h} className="px-3 py-2 text-[var(--foreground)]">
                                  {row[h] === null || row[h] === undefined ? "—" : String(row[h])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <Link
                        href={`/corporate-finance?fileId=${encodeURIComponent(selectedFile.id)}`}
                        className="rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
                      >
                        Review &amp; Save in Corporate Finance
                      </Link>
                      <p className="basis-full text-xs text-[var(--muted-foreground)]">
                        Destination imports are available only for corporate statements and require authenticated private Supabase storage. Other destinations are not yet supported.
                      </p>

                      <div className="flex gap-3 text-xs font-semibold text-[var(--primary)]">
                        <Link href="/corporate-finance" className="hover:underline">
                          View Corporate Finance
                        </Link>
                        <Link href="/portfolio" className="hover:underline">
                          View Portfolio
                        </Link>
                        <Link href="/" className="hover:underline">
                          View Dashboard
                        </Link>
                      </div>
                    </div>
                  </>
                ) : null}
              </>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <h2 className="text-sm font-semibold text-[var(--foreground)]">
          Recent Import Batches ({imports.length})
        </h2>
        {imports.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            No data batches have been imported in this session yet.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {imports.map((b) => (
              <div
                key={b.batchId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--foreground)]">{b.originalFilename}</span>{" "}
                  <span className="text-[var(--muted-foreground)]">
                    → {b.targetDestination.replace(/_/g, " ")} ({b.fiscalPeriod}, {b.currency})
                  </span>
                </div>
                <div className="text-[var(--foreground)]">
                  Imported: <strong>{b.rowsImported}</strong> rows · Skipped: {b.rowsSkipped}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
